
const fs = require('fs')
const path = require('path')

const images = [
  ['science', 'Science', 'S', '#e8f7ef'],
  ['english', 'English', 'E', '#fff0e6'],
  ['coding', 'Coding', 'C', '#e8f0ff'],
  ['art-design', 'Art & Design', 'A', '#fce8f3'],
  ['music', 'Music', 'M', '#f3e8ff'],
  ['football', 'Football', 'F', '#e8f7e8'],
  ['robotics', 'Robotics', 'R', '#e5f5fa'],
  ['drama', 'Drama', 'D', '#fff2db'],
  ['creative-writing', 'Creative Writing', 'W', '#f2edff']
]

const folder = path.join(__dirname, 'public', 'images')

fs.mkdirSync(folder, { recursive: true })

for (const [filename, title, symbol, color] of images) {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="600" height="400" viewBox="0 0 600 400">
  <rect width="600" height="400" fill="${color}"/>
  <circle cx="300" cy="155" r="85" fill="#172b45"/>
  <text x="300" y="180" text-anchor="middle"
        font-family="Arial" font-size="75"
        fill="white">${symbol}</text>
  <text x="300" y="305" text-anchor="middle"
        font-family="Arial" font-size="36"
        font-weight="bold" fill="#172b45">${title.replace('&', '&amp;')}</text>
</svg>`

  fs.writeFileSync(
    path.join(folder, `${filename}.svg`),
    svg.trim()
  )

  console.log(`Created ${filename}.svg`)
}
