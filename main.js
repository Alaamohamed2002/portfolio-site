const lazySection = document.querySelectorAll( ".lazy-section" );
const sectionObserver = new IntersectionObserver( ( entries ) =>
{
        entries.forEach( entry =>
        {
                if ( entry.isIntersecting )
                {
                        entry.target.classList.add( "visiable" );
                        sectionObserver.unobserve( entry.target );
                }
        } );
} );
lazySection.forEach( section => sectionObserver.observe( section ) );


let num = document.querySelector( ".box .pro-num" );
let aboutSection = document.querySelector( ".about" );
let started = false;
        
window.onscroll = function ()
{
        let sectionTop = aboutSection.getBoundingClientRect().top;
        let screenHeight = window.innerHeight;

        if ( sectionTop < screenHeight - 100 && !started )
        {
                startCount( num );
                started = true;
        }
}

function startCount ( el ){
        let goal = el.dataset.goal;
        let counter = setInterval(() => {
                el.textContent++;
                if ( el.textContent == goal )
                {
                        el.textContent = `${ goal } +`;
                        clearInterval( counter );
                }
        }, 1000 / goal);
}

let getyear = document.querySelector( "footer p span" );

getyear.innerHTML = new Date().getFullYear();
