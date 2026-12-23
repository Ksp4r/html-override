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

//Variables derived from page
const mode = document.title.includes("Free Download")? "download" : "silent";
const title = document.title.split(" Free Download")[0];
const content = document.querySelector('.container.no-padding');
const padding = content?.getBoundingClientRect().x || 250;
function get_target(){//Get item element for preview
    return document.querySelector('[data-su-adult]:hover')
}
function img_source(t){//Get item href and attempt to return screenshots
    const base = t.querySelector('.wp-post-image').src.split('Free-Download-Steam')[0];
    return [`${base}crack.jpg`,`${base}pc.jpg`];
}
//New Elements
const container = document.createElement('div');
const a = document.createElement('a');
const b = document.createElement('div');
const bigpig = document.createElement('div');
bigpig.append(document.createElement('img'));
Object.assign(bigpig.style, {'display':'none', 'backdrop-filter':'brightness(0.4)', 
                             'position':'fixed', 'left':'0px', 'top':'0px', 'z-index':1000000,
                             'width':`100vw`, 'height':'100vh', 'background-size':'contain', 'background-repeat':'no-repeat', 'background-position':'50%'});
document.body.append(bigpig);
bigpig.popup = function(url){
    Object.assign(this.style, {'display':'', 'background-image':`url(${url})`});
}
bigpig.onclick = function(){this.style.display = 'none';}
const u=new URL(location.href);
var appData;

const shots = document.createElement('div');

Object.assign(shots.style, {'display':'flex', 'flex-flow':'column', 'overflow-y':'auto',
                            'position':'fixed', 'width':padding + 'px', 'height':'calc(100vh - 20px)', 'padding':'10px', 'box-sizing':'border-box', 'right':'0px', 'top':'0px'});

const su_nails = document.createElement('div');
const nails = document.createElement('div');
Object.assign(nails.style, {'display':'flex', 'flex-flow':'column', 'justify-content':'flex-start', 'align-items':'center'});

shots.append(su_nails, nails);

const i1 = document.createElement('img');
const i2 = document.createElement('img');
su_nails.append(i1, i2);

if (mode == 'download'){
    //download mode is single-item view with download link active.
    //Elements containing relevant data
    const size = document.querySelector('.sg-download span')?.textContent;
    //Main Code
    u.searchParams.set('auto','true');
    Object.assign(container.style, {display:'flex', 'flex-flow':'column', gap:'3px', position:'fixed', zIndex:99999, font:'14px sans-serif', 
                                   'top':'0px', 'left':'0px', 'padding':'10px', 'width':padding + 'px', 'box-sizing':'border-box'});
    document.body.append(container);
    a.classList.add('link', 'auto-link');
    a.href=u.href;
    a.textContent = `(${size}) ${title}`;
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
        a.textContent = `(${size}) ${appData['name']}`;
        b.image.src = appData['capsule_imagev5'];
        b.appid.textContent = appData['steam_appid'];
        b.dev.textContent = appData['developers'].join(', ');
        b.publisher.textContent = appData['publishers'].join(', ');
        b.release.textContent = appData['release_date']['date'];
        b.desc.innerHTML = decodeURI(appData.short_description);
        b.price.style.setProperty('--initial',`"${appData['price_overview']?.['initial_formatted'] || ""} "`);
        b.price.textContent = appData['price_overview']?.['final_formatted'] || "";
        let imgs = [];
        for (const n of appData.screenshots){
            let img = document.createElement('img');
            img.onclick = function(){
                bigpig.popup(this.getAttribute('data-url'));
            }
            img.src = n['path_thumbnail'];
            img.setAttribute('data-url',n['path_full']);
            imgs.push(img);
        }
        nails.replaceChildren(...imgs);
    }
    container.append(a, b);
}

shots.append(su_nails, nails);
document.body.append(shots);

//show screenshots on hover
document.body.addEventListener('mouseover', (event)=>{
    const target = get_target();
    if (target){
        clearTimeout(timer);
        img = img_source(target);
        i1.src = img[0];
        i2.src = img[1];
        timer = setTimeout(()=>{
            if (target && target.matches(':hover')){
                su_nails.style.display = '';
                nails.style.display = 'none';
            }
        }, 200);
    } else {
        timer = setTimeout(()=>{
            su_nails.style.display = 'none';
            nails.style.display = '';
        }, 200);
    }
});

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
        console.log(`Response recieved:`, event.data);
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
