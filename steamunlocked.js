const style = document.createElement('style');style.textContent = `
.link{
    padding:10px;
    background:#fff;
    color:#00e;
    border:2px solid #888;
    border-radius: 6px;
    font: 14px sans-serif;
}
.steam-frame{
    display:flex;
    flex-flow:column;
    border: 2px solid gray;
    padding: 5px;
    border-radius: 6px;
    width: 230px;
    height:fit-content;
    color: white;
    background:#1b2838;
}
.steam-link{
    cursor: pointer;
}
.steam-link:hover{
    color: #b0e015;
}
.steam-link:before{
    content:'app ID: ';
    color: grey;
}
.steam-pub{
    color: grey;
}
.steam-desc{
    color: lightskyblue;
}
.steam-price{
    color:#b0e015;
}
.steam-price:before{
    content: var(--initial);
    padding-right: 0.5em;
    color: grey;
    text-decoration: line-through;
}
.auto-link{
    color: blue !important;
    font-size: 1.5rem !important;
    max-width:230px;
}
.auto-link::after{
    content:"Prepare to Board, Matey!";
    display:block;
    color: grey !important;
    font-size: 1rem !important;
}`;
document.head.append(style);
const mode = document.title.includes("Free Download")? "download" : "silent";
const title = encodeURIComponent(document.title.split(" Free Download")[0]);
const container = document.createElement('div');
const a = document.createElement('a');
const b = document.createElement('div');
const u=new URL(location.href);
var appData;

if (mode == 'download'){
    //download mode is single-item view with download link active.
    u.searchParams.set('auto','true');
    Object.assign(container.style, {display:'flex', 'flex-flow':'column', gap:'3px', position:'fixed', top:'10px', left:'10px', zIndex:99999, font:'14px sans-serif'});
    document.body.append(container);
    a.classList.add('link', 'auto-link');
    a.href=u.href;
    a.textContent = `(${document.querySelector(".su-hchip--size").textContent}) ${document.querySelector(".su-hero__title").textContent}`;
    b.classList.add('steam-frame');
    b.image = document.createElement('img');
    b.appid = document.createElement('h3');
    b.appid.classList.add('steam-link');
    b.appid.onclick = ()=>{
        window.open(`https://store.steampowered.com/app/${b.appid.textContent}/`);
    }
    b.append(b.appid, b.image);
    for (const cat of ['dev','publisher','release','price','desc']){
        b[cat] = document.createElement('p');
        b.append(b[cat]);
    }
    b.publisher.classList.add('steam-pub');
    b.desc.classList.add('steam-desc');
    b.price.classList.add('steam-price');
    b.render = ()=>{
        a.textContent = `(${document.querySelector(".su-hchip--size").textContent}) ${appData['name']}`;
        b.image.src = appData['capsule_imagev5'];
        b.appid.textContent = appData['steam_appid'];
        b.dev.textContent = appData['developers'].join(', ');
        b.publisher.textContent = appData['publishers'].join(', ');
        b.release.textContent = appData['release_date']['date'];
        b.desc.innerHTML = decodeURI(appData.short_description);
        b.price.style.setProperty('--initial',`"${appData['price_overview']['initial_formatted']} "`);
        b.price.textContent = appData['price_overview']['final_formatted'];
    }
    container.append(a, b);
}
if (document.querySelector('#main-content')){
    //Make screenshots visible on cover-item hover
    const i1 = document.createElement('img');
    const i2 = document.createElement('img');
    const shots = document.createElement('div');
    var timer = setTimeout(()=>{}, 100);
    shots.append(i1, i2);
    document.body.append(shots);
    Object.assign(document.querySelector('#main-content').style, {'position':'relative'});
    Object.assign(shots.style, {'display':'none', 
        'flex-flow':'column', 'justify-content':'center', 
        'position':'fixed', 'left':'15px', 'top':'0px',
        'max-width':'365px', 'height':'100vh'});
    
    document.querySelector('#main-content').addEventListener('mouseover',(event)=>{
        target = document.querySelector('.cover-item:hover') || document.querySelector('.su-cat__card:hover');
        clearTimeout(timer);
        if (target){
            clearTimeout(timer);
            img = target.querySelector('.wp-post-image').src.split('Free-Download-Steam')[0];
            i1.src = `${img}crack.jpg`;
            i2.src = `${img}pc.jpg`;
            timer = setTimeout(()=>{
                if (target.matches(':hover')){
                    Object.assign(shots.style, {'display':'flex'});
                }
            }, 200);
        } else if (event.target != shots){
            timer = setTimeout(()=>{
                Object.assign(shots.style, {'display':'none'});
            }, 200);
        }
    }, true);
}
let steamWin = false, win;
const channel = new BroadcastChannel('kspar-steam');
channel.onmessage = event =>{
    if (win?.closed) win = undefined;
    if (win){
        if (event.data.type == 'steam-ping') {
            console.log('ping recieved, Sending response');
            channel.postMessage({type:'ping-response'});
        }
        else if (event.data.type == 'kspar-query'){
            console.log(`request "${event.data.title}" recieved, querying...`);
            win.postMessage({type:'kspar-query', title:event.data.title}, "*");
        }
    }
    else if (!steamWin && event.data.type == 'ping-response'){
        console.log(`ping response recieved, requesting "${title}"`);
        channel.postMessage({type:'kspar-query',title:title});
        steamWin = true;
    }
    else if (event.data.type == title){
        appData = event.data.appData;
        b.render();
        channel.onmessage = ()=>{};
    }
};
channel.postMessage({type:'steam-ping'});
setTimeout(()=>{
    if (!steamWin){
        window.addEventListener('message', (event)=>{
            if (mode == "download" && event.data.type == 'query-ready'){
                win.postMessage({type:'kspar-query', title:title}, "*");
            }
            if (event.data.type == 'query-result'){
                console.log(`query result "${event.data.title}" recieved, posting...`);
                channel.postMessage({type:event.data.title, appData:event.data.appData});
                if (event.data.title == title){
                    appData = event.data.appData;
                    b.render();
                }
            }
        });
        win = window.open(`https://store.steampowered.com?kspar=steam_query`);
        const b = document.createElement('base');
        b.setAttribute('target','_blank');
        document.head.append(b);
        window.addEventListener('beforeunload', ()=>{win.close();});
    }
}, 100);
