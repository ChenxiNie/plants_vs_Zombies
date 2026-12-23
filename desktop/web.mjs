import {build} from 'esbuild'
import {readFile, writeFile, copyFile, mkdir, rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const out='dist/web'
// One inline module keeps file: URLs working without a local HTTP server
// or relaxing the web view's cross-origin file access policy.
const {outputFiles}=await build({
  absWorkingDir:process.cwd(),entryPoints:['game.js'],bundle:true,format:'esm',target:'safari16',write:false
})
const html=await readFile('index.html','utf8')
const script='<script type="module" src="game.js"></script>'
if(!html.includes(script))throw Error('Missing game entry point')
const js=outputFiles[0].text
if(/<\/script/i.test(js))throw Error('Unsafe closing tag in inline module')
const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline' file:; img-src 'self' file:"
const page=html.replace(script,()=>'<script type="module">'+js+'</script>')
  .replace('<head>','<head>\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">')
await rm(out,{recursive:true,force:true})
await mkdir(out+'/assets',{recursive:true})
await writeFile(out+'/index.html',page)
await copyFile('style.css',out+'/style.css')
for(const name of ['honey.svg','farm.webp','night.webp','pool.webp','roof.webp','snow.webp','squash.webp','plants.webp']){
  await copyFile('assets/'+name,out+'/assets/'+name)
}
