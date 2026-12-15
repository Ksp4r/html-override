const params = new URLSearchParams({cc:'AU', json:'1', 'ignore_preferences':'1', sort_by:'Relevance'});
window.addEventListener('message', async(event)=>{
    if (event.data.type == 'kspar-query'){
        console.log(`Request "${event.data.title}" recieved, querying...`);
        //First use search/results to find a relevant appID
        params.set('term',event.data.title);
        const search = await fetch(`https://store.steampowered.com/search/results/?${params}`);
        const search_results = await search.json();
        var appid;
        if (search_results.items.length < 1){
            console.error("Query Error: Search returned Nothing");
            console.log('Search results: ', search);
            return;
        }
        for (const app of search_results.items){
            if (app.name == event.data.title){
                appid = app.logo.match(/apps\/(\d+)\//)[1];
            }
            if (appid){
                break;
            }
        }
        if (appid == undefined){
            console.warn("Title match not found. Returning first result");
            appid = search_results.items[0].logo.match(/apps\/(\d+)\//)[1];
        }
        //Now use appdetails to fetch actual app data
        params.set('appids',appid);
        const storepage = await fetch(`https://store.steampowered.com/api/appdetails?${params}`);
        const app = await storepage.json();
        if (app[appid]){
            console.log('Response found: ', {type:'query-result', title:event.data.title, appData:app[appid].data});
            event.source.postMessage({type:'query-result', title:event.data.title, appData:app[appid].data}, "*");
            return;
        }
        console.log('AppID match not found: iterating search results');
        let found;
        for (const item of Object.values(app)){
            if (item.data.name == title){
                console.log('Title match found. Getting app data')
                found = item.data;
                break;
            }
        }
        if (!found){
            try{
                found = Object.values(app)[0];
                console.warn('App Match not found. Returning first object');
            } catch {
                console.error('App Match not found.');
                return;
            }
        }
        event.source.postMessage({type:'query-result', title:title, appData:found}, "*");
        console.log('Search result: ', search);
        console.log('appid: ', appid);
        console.log('app: ', app);
    }
});
window.addEventListener('load', ()=>{window.opener.focus()});
window.opener.postMessage({type:'query-ready'}, "*");
