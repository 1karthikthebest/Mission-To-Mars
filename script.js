const ids=['launch','journey','landing','survival','rover','storm','report'];

let current=0, selectedSite='Jezero Crater', plan='', storm='', samples=new Set(), sample=0, seconds=0;
let missionTimer=null, countdownTimer=null, launchTimeout=null;

const $=id=>document.getElementById(id);

// NAVIGATION

function show(id){
    ids.forEach(x=>$(x).hidden=x!==id);

    document.querySelectorAll('.chapters button').forEach(b=>{
        b.classList.toggle('active',b.dataset.ch===id);
        b.disabled=ids.indexOf(b.dataset.ch)>ids.indexOf(id);
    });

    current=ids.indexOf(id);
    window.scrollTo(0,0);
}

// MISSION TIMER

function tick(){
    seconds++;

    $('elapsed').textContent=
        String(Math.floor(seconds/60)).padStart(2,'0')+':'+
        String(seconds%60).padStart(2,'0');

    $('distance').textContent=(1250+seconds*8).toLocaleString()+' km';
}

function startTimer(){
    if(missionTimer) clearInterval(missionTimer);
    missionTimer=setInterval(tick,1000);
}

// LAUNCH

$('launchBtn').addEventListener('click',()=>{
    let n=10;
    const btn=$('launchBtn');

    btn.disabled=true;
    $('countdown').textContent='T−10';

    countdownTimer=setInterval(()=>{
        n--;

        $('countdown').textContent=n>0?'T−'+n:'LIFTOFF!';

        if(n<=0){
            clearInterval(countdownTimer);
            countdownTimer=null;

            launchTimeout=setTimeout(()=>{
                launchTimeout=null;
                show('journey');
                startTimer();
            },1100);
        }
    },350);
});

// CHAPTER NAVIGATION

document.querySelectorAll('[data-next]').forEach(b=>{
    b.addEventListener('click',()=>show(b.dataset.next));
});

document.querySelectorAll('[data-ch]').forEach(b=>{
    b.addEventListener('click',()=>{
        const target=ids.indexOf(b.dataset.ch);
        if(target>=0 && target<=current) show(b.dataset.ch);
    });
});

// LANDING SITE

document.querySelectorAll('.site').forEach(b=>{
    b.addEventListener('click',()=>{
        selectedSite=b.dataset.site;

        document.querySelectorAll('.site').forEach(x=>{
            x.classList.toggle('selected',x===b);
        });

        $('siteMsg').textContent='Selected: '+selectedSite;
    });
});

// HABITAT MANAGEMENT

document.querySelectorAll('[data-plan]').forEach(b=>{
    b.addEventListener('click',()=>{
        plan=b.dataset.plan;

        let vals=plan==='conserve'?[78,65,91]:[72,58,59];

        $('oVal').textContent=vals[0]+'%';
        $('wVal').textContent=vals[1]+'%';
        $('eVal').textContent=vals[2]+'%';

        document.querySelectorAll('[data-plan]').forEach(x=>{
            x.classList.toggle('selected',x===b);
        });

        $('planMsg').textContent=plan==='conserve'
            ?'Non-essential activity paused. More energy remains for critical habitat systems.'
            :'Normal activity continues, using more simulated energy and water reserves.';

        $('survivalNext').disabled=false;
    });
});

$('survivalNext').addEventListener('click',()=>{
    if(plan) show('rover');
});

// SCIENCE SAMPLES

const sampleData=[
    [
        'Sample A — Fine layered sediment',
        'Thin layers can form as particles settle over time. Similar structures on Earth can form in bodies of water.',
        'It may record an environment where sediments accumulated.'
    ],
    [
        'Sample B — Rounded mineral grains',
        'Rounded grains can become smooth after transport and abrasion. Their shape can help scientists investigate how they moved.',
        'They may have been transported and worn down.'
    ],
    [
        'Sample C — Fractured volcanic rock',
        'Cracks can form through cooling, impacts or later geological stresses. More context is needed to identify the cause.',
        'Compare the fractures with nearby rocks and other measurements.'
    ]
];

function renderSample(){
    let s=sampleData[sample];

    $('sampleTitle').textContent=s[0];
    $('sampleDesc').textContent=s[1];
    $('sampleQuestion').textContent='What is the most careful interpretation?';

    $('answers').innerHTML=`
        <button type="button" class="option answer" data-ok="yes">${s[2]}</button>
        <button type="button" class="option answer" data-ok="no">This proves that life existed on Mars.</button>
    `;

    $('sampleMsg').textContent=samples.has(sample)
        ?'Already recorded in the science log.'
        :'Analyse the evidence without jumping beyond what it shows.';

    $('sampleCount').textContent=samples.size+' / 3 SAMPLES ANALYSED';

    $('nextSample').disabled=true;
    $('roverNext').disabled=samples.size!==3;

    if(samples.has(sample)){
        document.querySelectorAll('[data-ok]').forEach(b=>b.disabled=true);
    }
}

$('answers').addEventListener('click',e=>{
    let b=e.target.closest('[data-ok]');
    if(!b || b.disabled) return;

    if(b.dataset.ok==='yes'){
        samples.add(sample);

        $('sampleMsg').textContent='Evidence-based interpretation recorded.';

        document.querySelectorAll('[data-ok]').forEach(x=>x.disabled=true);

        $('sampleCount').textContent=samples.size+' / 3 SAMPLES ANALYSED';

        if(samples.size===3){
            $('roverNext').disabled=false;
            $('nextSample').disabled=true;
        }else{
            $('nextSample').disabled=false;
        }
    }else{
        $('sampleMsg').textContent='Not quite. Avoid claiming more than the evidence supports. Try again.';
    }
});

// NEXT SAMPLE

$('nextSample').addEventListener('click',()=>{
    if(sample<2 && samples.has(sample)){
        sample++;
        renderSample();
    }
});

renderSample();

$('roverNext').addEventListener('click',()=>{
    if(samples.size===3) show('storm');
});

// DUST STORM

document.querySelectorAll('[data-storm]').forEach(b=>{
    b.addEventListener('click',()=>{
        storm=b.dataset.storm;

        document.querySelectorAll('[data-storm]').forEach(x=>{
            x.classList.toggle('selected',x===b);
        });

        $('stormMsg').textContent=storm==='secure'
            ?'Habitat secured. Outdoor work pauses while essential systems are checked.'
            :'The rover remains exposed. More data may be collected, but equipment faces greater risk.';

        $('reportNext').disabled=false;
    });
});

// MISSION REPORT

$('reportNext').addEventListener('click',()=>{
    if(!storm) return;

    $('rSite').textContent=selectedSite;
    $('rPlan').textContent=plan==='conserve'?'Power conservation':'Normal operations';
    $('rSamples').textContent=samples.size+' / 3';
    $('rStorm').textContent=storm==='secure'?'Habitat secured':'Rover kept outside';

    show('report');
});

// RESTART

$('restart').addEventListener('click',()=>{
    if(missionTimer){
        clearInterval(missionTimer);
        missionTimer=null;
    }

    if(countdownTimer){
        clearInterval(countdownTimer);
        countdownTimer=null;
    }

    if(launchTimeout){
        clearTimeout(launchTimeout);
        launchTimeout=null;
    }

    seconds=0;
    sample=0;
    plan='';
    storm='';
    samples=new Set();
    selectedSite='Jezero Crater';

    $('elapsed').textContent='00:00';
    $('distance').textContent='1,250 km';
    $('countdown').textContent='COMMANDER AUTHORIZATION REQUIRED';

    $('launchBtn').disabled=false;

    $('oVal').textContent='78%';
    $('wVal').textContent='65%';
    $('eVal').textContent='82%';

    $('survivalNext').disabled=true;
    $('roverNext').disabled=true;
    $('nextSample').disabled=true;
    $('reportNext').disabled=true;

    document.querySelectorAll('.site').forEach((b,i)=>{
        b.classList.toggle('selected',i===0);
    });

    document.querySelectorAll('[data-plan],[data-storm]').forEach(b=>{
        b.classList.remove('selected');
    });

    $('siteMsg').textContent='Selected: Jezero Crater';
    $('planMsg').textContent='Choose an operations plan.';
    $('stormMsg').textContent='Choose how to respond.';
    $('sampleCount').textContent='0 / 3 SAMPLES ANALYSED';

    renderSample();
    show('launch');
});

// PRINT REPORT

$('print').addEventListener('click',()=>{
    window.print();
});

// INITIALIZE

show('launch');

console.log('MARS-01 Mission Control initialized.');