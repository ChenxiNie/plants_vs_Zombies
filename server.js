import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',svg:'image/svg+xml',png:'image/png',webp:'image/webp'}
const files=new Set(['landscape.js',
  'hammer/index.html','hammer/arcade.js','hammer/play.js','hammer/arcade.css','hammer/mallet.svg','hammer/market.webp','hammer/title.webp',
  'index.html','game.js','style.css','battle.js','render.js','assets/honey.svg','assets/plants.png','assets/farm.png','assets/squash.png','scenery.js','levels.js','zombies.js','campaign.js',
  ...['farm','plants','squash','night','pool','roof','snow'].map(scene=>'assets/'+scene+'.webp')])
const port=Number(process.env.PORT||5173)
createServer(async(req,res)=>{
  const url=req.url.split('?')[0].slice(1)
  if(url==='hammer'){res.writeHead(301,{Location:'hammer/'}).end();return}
  const path=url==='hammer/'?'hammer/index.html':url||'index.html'
  if(!files.has(path)){res.writeHead(404).end();return}
  try{
    const body=await readFile(new URL(path,import.meta.url))
    res.writeHead(200,{'Content-Type':types[path.split('.').pop()],'Cache-Control':'no-cache'}).end(body)
  }catch{res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
