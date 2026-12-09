// Open a page in headless Chrome and print the value of a JS expression once it is truthy.
// usage: node tools/cdp.cjs <url> [expression]   (default expression: document.body.getAttribute("data-r"))
const {spawn}=require('child_process');
const url=process.argv[2],expr=process.argv[3]||'document.body.getAttribute("data-r")';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--remote-debugging-port=9333','--user-data-dir=/tmp/cdp-prof-pogg','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let tabs;for(let i=0;i<40;i++){try{tabs=await (await fetch('http://127.0.0.1:9333/json')).json();if(tabs.length)break}catch{}await sleep(250)}
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id])pend[d.id](d)};
 const send=(method,params)=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await send('Page.enable');await send('Page.navigate',{url});await sleep(2500);
 let res;for(let i=0;i<180;i++){res=await send('Runtime.evaluate',{expression:expr,returnByValue:true});if(res.result?.result?.value)break;await sleep(1000)}
 console.log(res.result?.result?.value||JSON.stringify(res));
 ch.kill();process.exit(0);
})();
