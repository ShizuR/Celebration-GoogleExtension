console.log("conected to celebContentScript.js");

let body = document.querySelector('body');
var audio = new Audio();

// shadow root DOM for encapsulate extension and isolate styles from the webpage
const shadowHost = document.createElement('div');
Object.assign(shadowHost.style, {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '100vw',
  height: '100vh',
  pointerEvents: 'none' // allow clicks to pass through unless children explicitly enable pointer-events
});
body.appendChild(shadowHost);
let highestZindex = getHighestZindex() + 1;
shadowHost.style.zIndex = highestZindex;
const shadowRoot = shadowHost.attachShadow({mode: 'open'});

// inject CSS synchronously into the shadow root to avoid timing issues
const style = document.createElement('style');
style.textContent = `
/* using Web Animation API */

:host {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    overflow: hidden; /* keeps children inside viewport */
    display: block;
}

/* small reset so images and divs are predictable inside shadow DOM */
* { box-sizing: border-box; margin: 0; padding: 0; }

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
}

@keyframes slideLeft {
    from { background-position: 0 0; }
    to { background-position: -1920px 0; }
}

.fadeInElement{
    animation: fadeIn 1s;
}

.fadeOutElement{
    animation: fadeOut 1s;
}

.picFullScreen{
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    background-repeat: repeat-x;
    background-color: transparent;
    position: absolute;
    background-size: auto 100%;
    background-position: 0 0;
    animation: slideLeft 10s linear infinite;
    
}

.picFullScreenFixed{
    margin: 0;
    padding: 0;
    width: 100vw;
    height: 100vh;
    top: 0;
    left: 0;
    position: absolute; /* make sure it stays in place when scrolling */
    pointer-events: auto; /* allow clicks for interactive pieces (floatie) */
}

/* images used as sprites inside containers */
  .picFullScreenAbsolute, img.picSprite {
    position: absolute;
    top: 0;
    left: 8%;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    pointer-events: auto;
    display: block;
  }

.floatieContainer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center; /* horizontal center */
  align-items: center;     /* vertical center */
  pointer-events: auto;    /* keep clickable */
}

`;
shadowRoot.appendChild(style);

console.log("highestZindex: ", highestZindex);

// function to play audio in loop
function playAudioLong(path) {
    audio.pause();
    audio = new Audio(chrome.runtime.getURL(path));
    audio.loop = true;
    audio.play();
}

// function to play audio only once
function playAudioShort(path){
    audio.pause();
    audio = new Audio(chrome.runtime.getURL(path));
    audio.loop = false;
    audio.play();
}

// function to create an image and put it in a dictionary if it's not null
function createImageElement(path, zIndex, name, dict) {
    const img = document.createElement('img');
    img.className = 'picSprite';
    img.src = path;
    img.style.zIndex = zIndex;
    if (dict !== null) {
        dict[name] = img;
    }
    return img;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    //if (request.action === "beach") {
    playAudioLong('audio/Beach/SurfersLick.mp3');
    beachAnimation();
    //} else if (request.action === "fireworks") {
    //    fireworksAnimation();
    //} else if (request.action === "disco") {
    //    discoAnimation();
    //}
});

function translucentOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'picFullScreen fadeInElement';
    overlay.style.backgroundImage = `url(${chrome.runtime.getURL('images/blackOverlay.png')})`;
    overlay.style.zIndex = highestZindex;
    shadowRoot.appendChild(overlay);
}

function getHighestZindex() {
  const zIndexes = [];
  const allElements = Array.from(document.querySelectorAll('*'));
  function collectZIndexes(elements) {
    for (const element of elements) {
      const zIndex = window.getComputedStyle(element, null).getPropertyValue("z-index");
      if (zIndex !== undefined && zIndex !== 'auto') zIndexes.push(Number(zIndex));
    }
  }
  collectZIndexes(allElements);
  const shadowHosts = allElements.filter(el => el.shadowRoot);
  for (const hostEl of shadowHosts) {
    // get styles from inside those shadowRoots if present
    try {
      const inner = hostEl.shadowRoot ? Array.from(hostEl.shadowRoot.querySelectorAll('*')) : [];
      collectZIndexes(inner);
    } catch (e) {}
  }
  return zIndexes.length === 0 ? 0 : Math.max(...zIndexes);
}

function beachAnimation() {

    // created the sea as divs in order to use repeat-x
    const lastWave = document.createElement('div');
    lastWave.style.backgroundImage = `url(${chrome.runtime.getURL('images/Beach/lastWave.PNG')})`;
    lastWave.className = 'picFullScreen';
    lastWave.style.top = '20%';
    lastWave.style.zIndex = highestZindex + 1;

    const midWave = document.createElement('div');
    midWave.style.backgroundImage = `url(${chrome.runtime.getURL('images/Beach/midWave.PNG')})`;
    midWave.className = 'picFullScreen';
    midWave.style.top = '25%';
    midWave.style.zIndex = highestZindex + 2;

    const firstWave = document.createElement('div');
    firstWave.style.backgroundImage = `url(${chrome.runtime.getURL('images/Beach/firstWave.PNG')})`;
    firstWave.className = 'picFullScreen';
    firstWave.style.top = '30%';
    firstWave.style.zIndex = highestZindex + 3;

    const waveAnimation = [
        {transform: 'translateY(100%)'},
        {transform: 'translateY(0)'}
    ]

    const waveTiming = {
        // using custom easing for the overshoot of the wave entrance
        easing: 'cubic-bezier(0.075, 0.82, 0, 1.23)',
        duration: 1000,
        fill: 'both' // ensures the wave stays at the initial position during delay
    }
    
    lastWave.animate(waveAnimation, waveTiming);
    midWave.animate(waveAnimation, {...waveTiming, delay: 100});
    firstWave.animate(waveAnimation, {...waveTiming, delay: 200});

    // created the floatie as a div as it contains multiple elements: the front and back of the floatie, the otter, and its accessories
    const floatie = document.createElement('div');
    floatie.className = 'floatieContainer';
    floatie.style.zIndex = highestZindex + 4;
    floatie.style.pointerEvents = 'auto';

    const imgNameFirst = ['backFloatie', 'drink', 'otterBack', 'sunglass', 'frontFloatie', 'otterFront'];
    const imgPathFirst = ['images/Beach/backFloatie.PNG', 'images/Beach/drink.PNG', 'images/Beach/otterSitBack.PNG', 'images/Beach/sunglass.PNG', 'images/Beach/frontFloatie.PNG', 'images/Beach/otterSitFront.PNG'];
    const floatieChildren = {};

    // for loop to create the initial images and add them to the floatie div for animation
    for (let i = 0; i < imgNameFirst.length; i++) {
        let img = createImageElement(chrome.runtime.getURL(imgPathFirst[i]), highestZindex + 4 + i, imgNameFirst[i], floatieChildren);
        floatie.appendChild(img);
    }

    // drink's position needed to be adjusted
    floatieChildren.drink.style.transform = 'rotate(-10deg)';
    floatieChildren.drink.style.left = '12%';
    floatieChildren.drink.style.top = '10%';

    const imgNameLast = ['otterLean', 'otterLeanHand', 'splash', 'otterFullBody', 'otterRollOne', 'otterRollTwo'];
    const imgPathLast = ['images/Beach/otterLean.PNG', 'images/Beach/otterLeanHand.PNG', 'images/Beach/splash.PNG', 'images/Beach/otterFullBody.PNG', 'images/Beach/otterRollOne.PNG', 'images/Beach/otterRollTwo.PNG'];
    const zIndexesLast = [floatieChildren.otterBack.style.zIndex, Number(floatieChildren.frontFloatie.style.zIndex) + 1, Number(firstWave.style.zIndex) - 1, Number(firstWave.style.zIndex) - 1, ...Array(imgNameLast.length - 4).fill(floatieChildren.frontFloatie.style.zIndex)];
    
    // for loop to create the next images that will be used later
    for (let i = 0; i < imgNameLast.length; i++) {
        createImageElement(chrome.runtime.getURL(imgPathLast[i]), zIndexesLast[i], imgNameLast[i], floatieChildren);
    }

    for (let i = 0; i < imgNameLast.length; i++) {
        console.log(floatieChildren[imgNameLast[i]]);
        console.log(floatie.children[i]);
    }

    // made the floatie rock in as the entrance, and when that is finished, make it rock back and forth infinitely
    floatie.animate(
        [
            { transform: 'translateX(100%) rotate(-3deg)'},
            { transform: 'translateX(0) rotate(3deg)' }
        ],
        {
            easing: 'ease-in-out',
            duration: 2000,
            delay: 300,
            fill: 'both'
        }
        ).finished.then(() => {
            floatie.animate(
                [
                    { transform: 'translateX(0) rotate(3deg)'},
                    { transform: 'translateX(0) rotate(-3deg)' }
                ],
                {
                    easing: 'ease-in-out',
                    duration: 2000,
                    fill: 'both',
                    iterations: Infinity,
                    direction: 'alternate'
                }
            );
            floatie.onclick = () => {
                floatie.onclick = null; // prevents animation being executed multiple times
                playAudioShort('audio/Beach/SurfersLickStinger.mp3');
                floatie.removeChild(floatieChildren.otterBack);
                floatie.append(floatieChildren.otterLean, floatieChildren.otterLeanHand);

                // to make a curved animation path, wrapped the sunglasses in a div to apply two different animations
                const wrap = document.createElement('div');
                wrap.className = 'picFullScreenFixed';
                wrap.style.zIndex = highestZindex + 200;
                wrap.animate(
                    [
                        { transform: 'translateX(-15%)', opacity: '0'}
                    ],
                    {
                        // custome easing to make the sunglasses 'pop' off the otter's eyes
                        easing: 'cubic-bezier(0, 0.01, 0.165, 1)',
                        duration: 700,
                        fill: 'both'
                    }
                )
                wrap.appendChild(floatieChildren.sunglass);
                shadowRoot.appendChild(wrap);

                // make the sunglasses bounce off screen
                floatieChildren.sunglass.animate(
                    [
                        {transform: 'translateY(100%)'}
                    ],
                    {
                        easing: 'cubic-bezier(0, -0.22, 1, -0.32)',
                        duration: 700,
                        fill: 'both'
                    }
                )

                // make the otter jump
                setTimeout(() => {
                    
                    // animate the background when the otter is jumping
                    [lastWave, midWave, firstWave, floatie].forEach(name => {
                        name.animate(
                            [
                                { transform: 'translateY(0)', offset: 0},
                                { transform: 'translateY(100%)', offset: 0.2},
                                { transform: 'translateY(100%)', offset: 0.9},
                                { transform: 'translateY(30%)', offset: 1}
                            ],
                            {
                                easing: 'ease-in-out',
                                duration: 2500,
                                fill: 'forwards'
                            }
                        );
                    });

                    setTimeout(() => {
                        floatie.removeChild(floatieChildren.otterLean);
                        floatie.removeChild(floatieChildren.otterLeanHand);
                        floatie.removeChild(floatieChildren.otterFront);
                        floatie.removeChild(floatieChildren.drink);
                        shadowRoot.appendChild(floatieChildren.otterFullBody);
                        floatieChildren.otterFullBody.style.rotate = '-90deg';
                    }, 500);

                    // remove floatie when it is out of frame
                    setTimeout(() => {
                        shadowRoot.removeChild(floatie);
                        shadowRoot.removeChild(wrap);
                    }, 600);

                    // make the otter roll
                    setTimeout(() => {
                        floatieChildren.otterFullBody.style.opacity = '0';
                        shadowRoot.append(floatieChildren.otterRollOne, floatieChildren.otterRollTwo);

                        // edit image for both rolling images
                        ['otterRollOne', 'otterRollTwo'].forEach(name => {
                            floatieChildren[name].style.width = '60%';
                            floatieChildren[name].style.height = '60%';
                            floatieChildren[name].style.left = '20%';
                            floatieChildren[name].style.top = '10%';
                        });

                        // alternate between each image to give a rolling animated effect
                        floatieChildren.otterRollOne.animate(
                            [
                                { opacity: 1},
                                { opacity: 0}
                            ],
                            {
                                duration: 100,
                                iterations: 3
                            }
                        );
                        floatieChildren.otterRollTwo.animate(
                            [
                                { opacity: 0 },
                                { opacity: 1 }
                            ],
                            {
                                duration: 100,
                                iterations: 3
                            }
                        ).finished.then(() => {
                            shadowRoot.removeChild(floatieChildren.otterRollOne);
                            shadowRoot.removeChild(floatieChildren.otterRollTwo);
                            floatieChildren.otterFullBody.style.opacity = '1';
                            floatieChildren.otterFullBody.style.rotate = '90deg';
                            floatieChildren.otterFullBody.animate(
                                [
                                    {transform: 'translateX(0)'},
                                    {transform: 'translateX(100%)'}
                                ],
                                {
                                    easing: 'ease-out',
                                    duration: 1500,
                                    fill: 'both',
                                    delay: 700
                                }
                            );
        
                            setTimeout(() => {
                                let splashSound = new Audio(chrome.runtime.getURL('audio/Beach/Splash.mp3'));
                                splashSound.play();
                                shadowRoot.appendChild(floatieChildren.splash);
                                floatieChildren.splash.classList.add('fadeInElement');
                                floatieChildren.splash.style.top = '1%';
                                setTimeout(() => {
                                    floatieChildren.splash.classList.remove('fadeInElement');
                                    floatieChildren.splash.classList.add('fadeOutElement');
                                }, 600);
                                
                            }, 500);

                            setTimeout(() => {
                                shadowRoot.removeChild(floatieChildren.splash);
                                setTimeout(() => {
                                    // once entire animation is finished, ensure that all the images have been deleted
                                    chrome.runtime.sendMessage({message: "showContextMenu"});
                                    shadowRoot.removeChild(firstWave);
                                    shadowRoot.removeChild(midWave);
                                    shadowRoot.removeChild(lastWave);
                                }, 100);
                            }, 2000);
                        });
                    }, 1400)
                }, 500);
            },
            floatie.style.cursor = 'pointer';
        }
    );

    shadowRoot.append(lastWave, midWave, firstWave, floatie);
}

function fireworksAnimation() {

}

function discoAnimation() {

}