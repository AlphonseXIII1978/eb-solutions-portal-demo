import { spawnSync } from 'node:child_process'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegPath from 'ffmpeg-static'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEMO_DIR = path.resolve(__dirname, '..')
const RAW_DIR = path.join(DEMO_DIR, 'raw')
const OUT_DIR = path.join(DEMO_DIR, 'output')
const RAW_VIDEO = path.join(RAW_DIR, 'portal-walkthrough.webm')
const SRT_FILE = path.join(DEMO_DIR, 'captions.srt')
const TITLE_VIDEO = path.join(RAW_DIR, 'title-card.mp4')
const END_VIDEO = path.join(RAW_DIR, 'end-card.mp4')
const CONCAT_LIST = path.join(RAW_DIR, 'concat.txt')
const MERGED_VIDEO = path.join(RAW_DIR, 'merged.mp4')
const FINAL_VIDEO = path.join(OUT_DIR, 'EB_Solutions_Employee_Portal_Demo.mp4')

const FONT =
  process.platform === 'darwin'
    ? '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
    : '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

const MAX_BYTES = 15 * 1024 * 1024

function runFfmpeg(args, label) {
  const result = spawnSync(ffmpegPath, args, { encoding: 'utf8' })
  if (result.status !== 0) {
    console.error(result.stderr)
    throw new Error(`ffmpeg failed: ${label}`)
  }
}

function escapeDrawtext(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
}

function makeTitleCard(outputPath, line1, line2, seconds, bg = '0x003366') {
  const filter = [
    `color=c=${bg}:s=1280x720:d=${seconds}`,
    `drawtext=fontfile='${FONT}':text='${escapeDrawtext(line1)}':fontcolor=white:fontsize=52:x=(w-text_w)/2:y=(h/2)-60`,
    `drawtext=fontfile='${FONT}':text='${escapeDrawtext(line2)}':fontcolor=0xB8D4F0:fontsize=28:x=(w-text_w)/2:y=(h/2)+20`,
  ].join(',')

  runFfmpeg(
    ['-y', '-f', 'lavfi', '-i', filter, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30', outputPath],
    `title card ${outputPath}`,
  )
}

const CAPTIONS = `1
00:00:06,000 --> 00:00:16,000
Welcome to the EB Solutions Employee Portal — your French benefits hub.

2
00:00:16,000 --> 00:00:32,000
The Home dashboard shows KPIs, health score, and draggable benefit tiles.

3
00:00:32,000 --> 00:00:50,000
My Coverage — view your plan, dependents, and benefit schedule.

4
00:00:50,000 --> 00:01:06,000
Claims — track reimbursement status and start a new submission.

5
00:01:06,000 --> 00:01:20,000
Services — browse wellness programs matched to your profile.

6
00:01:20,000 --> 00:01:34,000
Top-Up Flexi — explore optional coverage upgrades.

7
00:01:34,000 --> 00:01:58,000
Ask AI — type a question or browse 49 guided chat scenarios.

8
00:01:58,000 --> 00:02:10,000
Switch to FR for a French UI. Demo data only — no live backend required.

9
00:02:10,000 --> 00:02:20,000
Navigate with the bottom bar. Signed in as Tom Cruise for this demo.
`

async function compressToTarget(inputPath, outputPath) {
  const bitrates = ['900k', '750k', '600k', '450k', '350k']

  for (const videoBitrate of bitrates) {
    runFfmpeg(
      [
        '-y',
        '-i',
        inputPath,
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-b:v',
        videoBitrate,
        '-maxrate',
        videoBitrate,
        '-bufsize',
        `${parseInt(videoBitrate, 10) * 2}k`,
        '-vf',
        'scale=1280:720',
        '-movflags',
        '+faststart',
        '-an',
        outputPath,
      ],
      `compress ${videoBitrate}`,
    )

    const { size } = await stat(outputPath)
    console.log(`Attempt ${videoBitrate}: ${(size / 1024 / 1024).toFixed(2)} MB`)
    if (size <= MAX_BYTES) return size
  }

  const { size } = await stat(outputPath)
  return size
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  await writeFile(SRT_FILE, CAPTIONS, 'utf8')

  makeTitleCard(TITLE_VIDEO, 'EB Solutions', 'Employee Portal — 2-Min Demo', 8)
  makeEndCard(END_VIDEO, 'Demo complete', 'Synthetic data · Prototype v0.1', 12)

  runFfmpeg(
    [
      '-y',
      '-i',
      RAW_VIDEO,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '30',
      path.join(RAW_DIR, 'portal-walkthrough.mp4'),
    ],
    'convert webm to mp4',
  )

  const walkthroughMp4 = path.join(RAW_DIR, 'portal-walkthrough.mp4')

  await writeFile(
    CONCAT_LIST,
    [`file '${TITLE_VIDEO}'`, `file '${walkthroughMp4}'`, `file '${END_VIDEO}'`].join('\n'),
    'utf8',
  )

  runFfmpeg(
    [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      CONCAT_LIST,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      MERGED_VIDEO,
    ],
    'concat segments',
  )

  const subtitled = path.join(RAW_DIR, 'subtitled.mp4')
  runFfmpeg(
    [
      '-y',
      '-i',
      MERGED_VIDEO,
      '-vf',
      `subtitles=${SRT_FILE}:force_style='FontName=Arial Bold,FontSize=22,PrimaryColour=&HFFFFFF,OutlineColour=&H000000,Outline=2,Shadow=1,MarginV=36'`,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      subtitled,
    ],
    'burn subtitles',
  )

  const finalSize = await compressToTarget(subtitled, FINAL_VIDEO)
  const sizeMb = (finalSize / 1024 / 1024).toFixed(2)

  if (finalSize > MAX_BYTES) {
    throw new Error(`Could not compress below 15 MB (final: ${sizeMb} MB)`)
  }

  console.log(`\nDemo video ready: ${FINAL_VIDEO}`)
  console.log(`File size: ${sizeMb} MB`)
}

function makeEndCard(outputPath, line1, line2, seconds) {
  makeTitleCard(outputPath, line1, line2, seconds, '0x004080')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
