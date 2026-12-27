gsap.registerPlugin(ScrollTrigger);


/* Dynamic imgs: loaded only when they are about to be needed */
const preloadedImgs = [];

function preloadImgs(srcs) {
  srcs.forEach((src) => {
    const img = new Image();
    img.src = src;
    preloadedImgs.push(img); // keep a reference so the browser doesn't drop it
  });
}

const sceneSize = window.matchMedia("(max-width: 767px)").matches ? "-1080" : "";

function sceneSrc(scene) {
  return "./img/scene/" + scene + sceneSize + ".webp";
}

function unlockedMemberSrc(i) {
  return "./img/WJSN_THE_BLACK_2-" + i + ".webp";
}

// don't let a slow font hold the page behind the preloader
const fontsReady = Promise.race([
  document.fonts.ready,
  new Promise((resolve) => setTimeout(resolve, 2500))
]);

/* Device capabilities and preferences */
const HOVER = "(hover: hover) and (pointer: fine)"; // mouse or trackpad, whatever the window width
const canHover = window.matchMedia(HOVER).matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const useBlur = canHover && !reducedMotion; // animated blurs are too heavy for most phones and tablets

// run an endless animation only while its element is on screen
function playWhenVisible(animation, el) {
  new IntersectionObserver((entries) => {
    entries[entries.length - 1].isIntersecting ? animation.play() : animation.pause();
  }).observe(el);
}

// Endless marquee. Moves the whole line as one layer, by the exact width of
// `loopItems` texts, so that the repeat is seamless.
function createMarquee(container, { loopItems, startLoops, duration }) {
  const line = container.querySelector(".marquee");
  const texts = line.querySelectorAll(".text");
  const loopWidth = () => texts[loopItems].offsetLeft - texts[0].offsetLeft;

  const tween = gsap.fromTo(line, {
    x: () => -loopWidth() * startLoops
  }, {
    x: () => -loopWidth() * (startLoops - 1),
    duration: duration,
    ease: "none",
    repeat: -1,
    paused: true
  });

  // measure again after a resize or rotation, keeping the current position
  let measured = loopWidth();
  ScrollTrigger.addEventListener("refresh", () => {
    if (!line.isConnected || loopWidth() === measured) return;
    measured = loopWidth();
    const progress = tween.progress();
    tween.invalidate().progress(0).progress(progress);
  });

  if (!reducedMotion) {
    playWhenVisible(tween, container);
  }
}

let codename = "";

fontsReady.then(function () {

  window.experienceStarted = true;
  document.documentElement.classList.remove("no-experience");

  const body = document.querySelector("body");

  //-----------------------------------------------
  // HERO

  let heroSection = document.querySelector(".hero");
  let cursorActive = false;

  const mouse = document.querySelector(".mouse");

  // rest the asterisk next to the title
  function placeMouse() {
    const spot = document.querySelector(".asterisk-container").parentNode.getBoundingClientRect();
    const hero = heroSection.getBoundingClientRect();
    return { x: spot.left - hero.left, y: spot.top - hero.top };
  }

  const mouseStart = placeMouse();
  mouse.style.transform = "translate3d(" + mouseStart.x + "px, " + mouseStart.y + "px,0px)";

  // Reveal
  const introTimeline = gsap.timeline()
    .to("div.preloader", {
      delay: .3,
      opacity: 0,
      duration: .8,
      onComplete: () => {
        gsap.set('div.preloader', { visibility: "hidden", display: "none" });
        body.classList.remove('preloader');

        // init mouse position after loading screen
        if (!reducedMotion) {
          playWhenVisible(gsap.to(".mouse", {
            rotation: "360deg",
            duration: 3,
            repeat: -1,
            ease: 'none',
            paused: true
          }), mouse);
        }
        gsap.to(".mouse", {
          delay: 1.4,
          opacity: 1,
          duration: 1,
          ease: "power1.out"
        });

      }
    })
    .to(".mouse", {
      opacity: 0,
      duration: .8,
      ease: "power1.out"
    }, "<")
    .fromTo(".subheader-wrapper", {
      xPercent: -14,
      opacity: 0
    },
      {
        xPercent: 0,
        opacity: 1,
        stagger: .1,
        delay: 0.5,
        duration: 1,
        ease: "power2.out"
      })
    .fromTo(".header-wrapper .overlay", {
      clipPath: "inset(0% 0% 0% 0%)"
    }, {
      transform: "skew(-25deg)",
      delay: .5,
      clipPath: "inset(0% 0% 0% 100%)", // clip instead of width: no layout shift
      stagger: .1,
      duration: 1,
      ease: "power2.out"
    }, "<")
    .from(".header-wrapper .style-h1", {
      xPercent: -14,
      stagger: .1,
      duration: 1,
      ease: "power2.out"
    }, "<")
    .fromTo(".subheader-upper-wrapper .member-tag", {
      xPercent: -10,
      opacity: 0
    },
      {
        xPercent: 0,
        opacity: 1,
        stagger: .25,
        delay: 0.5,
        duration: .8,
        ease: "power2.out"
      }, "<")
    .fromTo(".subheader-lower-wrapper .member-tag", {
      xPercent: -10,
      opacity: 0
    },
      {
        xPercent: 0,
        opacity: 1,
        stagger: .25,
        duration: .8,
        ease: "power2.out"
      }, "<")
    .fromTo(".hero .single", {
      xPercent: -20,
      opacity: 0
    },
      {
        xPercent: 0,
        opacity: 1,
        duration: 1,
        ease: "power2.out",
        onComplete: () => {

          document.querySelector(".hero").classList.add("member-focusable");

          if (!cursorActive) {
            //document.querySelector(".cursor-container").appendChild(document.querySelector(".asterisk-container"));
            cursorActive = true;
          }
        }
      }, "<")
    .fromTo(".member-tag .overlay", {
      clipPath: "inset(0% 0% 0% 0%)"
    }, {
      transform: "skew(-25deg)",
      delay: .15,
      clipPath: "inset(0% 0% 0% 100%)", // clip instead of width: no layout shift
      stagger: .25,
      duration: 1,
      ease: "power2.out"
    }, "<");

  if (reducedMotion) {
    introTimeline.progress(1);
  }

  const heroContainer = document.querySelector('.hero .container');

  document.querySelectorAll(".member-tag").forEach((member) => {
    let memberClassList = member.classList;
    let memberFocus = memberClassList[0].replace("member-tag", "") + memberClassList[1].replace("-tag", "");

    member.addEventListener("mouseover", () => {
      if (heroContainer) {
        heroContainer.classList.add(memberFocus + "-focus");
      }
    });
    member.addEventListener("mouseout", () => {
      if (heroContainer) {
        heroContainer.classList.remove(memberFocus + "-focus");
      }
    });

    member.addEventListener("click", () => {
      if (member.classList.contains('seola-tag')) {
        window.open('https://www.instagram.com/seola_s/', '_blank');
      }
      else if (member.classList.contains('bona-tag')) {
        window.open('https://www.instagram.com/bn_95819/', '_blank');
      }
      else if (member.classList.contains('exy-tag')) {
        window.open('https://www.instagram.com/exychu__/', '_blank');
      } else if (member.classList.contains('eunseo-tag')) {
        window.open('https://www.instagram.com/eeunseo._.v/', '_blank');
      }
    });
  });

  // fade out the hero as a single layer
  const heroOut = gsap.timeline({
    scrollTrigger: {
      trigger: heroSection,
      pin: true,
      start: "top top",
      end: "+=80%",
      scrub: 1,
      // markers: false
    }
  });

  if (useBlur) {
    heroOut.to(heroContainer, { filter: "blur(20px)" })
      .to(heroContainer, { opacity: 0 });
  } else {
    heroOut.to(heroContainer, { opacity: 0, duration: 1 });
  }

  //-----------------------------------------------
  // GALLERY

  const gallerySection = document.querySelector('.gallery');
  const gallerySectionContainer = gallerySection.querySelector('.container');
  const galPanel = document.querySelectorAll(".gallery .member");
  const galleryImg = document.querySelectorAll('.gallery img');

  const gallerySubsection = document.querySelector(".gallery .subsection");

  // reveal
  gsap.from(gallerySectionContainer, {
    scrollTrigger: {
      trigger: gallerySection,
      start: "top 60%",
      end: "+=100%",
      scrub: 1,
      // markers: true,
    },
    opacity: 0,
    ...(!reducedMotion && { yPercent: 80 }),
    ...(useBlur && { filter: "blur(10px)" })
  });

  // pin gallery section
  let panelAnimation = gsap.timeline({
    scrollTrigger: {
      trigger: gallerySection,
      pin: true,
      pinSpacing: "margin",
      start: "top top",
      end: () => "+=" + gallerySubsection.offsetWidth,
      scrub: 1
    },
  }
  )
    .to(galPanel, {
      xPercent: -100 * (galPanel.length - 1) - 100,
      ease: "none",
      duration: 1
    });

  // img parallax effect
  const isSmallScreen = () => window.innerWidth <= 767;
  galleryImg.forEach((img) => {
    gsap.fromTo(img, {
      xPercent: () => isSmallScreen() ? -30 : -5,
      yPercent: 2
    }, {
      scrollTrigger: {
        trigger: img,
        containerAnimation: panelAnimation,
        start: "left right",
        end: "right left+=2",
        scrub: 1,
        invalidateOnRefresh: true,
      },
      xPercent: () => isSmallScreen() ? 0 : 30,
      yPercent: -2,
      ease: 'power2.out'
    });
  });


  // Gallery Marquee
  createMarquee(document.querySelector(".gallery-marquee"), { loopItems: 3, startLoops: 1, duration: 60 });

  //-----------------------------------------------
  // SOUNDTRACKS

  const soundtracksSection = document.querySelector(".soundtracks");
  const trackCs = document.querySelectorAll(".track-container");
  const trackCLeft = document.querySelector(".track-container-left");
  const trackCRight = document.querySelector(".track-container-right");
  let headerRevealed = false;

  const ostEnd = () => isSmallScreen() ? "+=150%" : "+=350%";
  const mm = gsap.matchMedia();

  function revealDivider() {
    gsap.set('.divider', { opacity: 1 });
    if (window.matchMedia(STACKED).matches) {
      gsap.fromTo('.divider', {
        width: '0%'
      }, {
        delay: .4,
        width: '100%',
        duration: 1,
        ease: 'power2.out'
      });
    } else {
      gsap.fromTo('.divider', {
        height: '0%'
      }, {
        delay: .4,
        height: '100%',
        duration: 1,
        ease: 'power2.out'
      });
    }
  }

  // "not all and" instead of min-width: zoomed pages can be e.g. 991.5px wide
  const STACKED = "(max-width: 991px)";
  const SIDE_BY_SIDE = "not all and " + STACKED;

  // stacked layout: animate the divider line horizontally, else vertically
  mm.add({
    stacked: STACKED,
    sideBySide: SIDE_BY_SIDE
  }, (context) => {
    gsap.timeline({
      scrollTrigger: {
        trigger: soundtracksSection,
        start: "top 50%",
        end: ostEnd,
        scrub: true,
        onEnter: revealDivider,
        onEnterBack: () => {
          gsap.to('.divider', {
            opacity: 1,
            duration: .2,
            ease: 'power2.out'
          });
        }
      }
    })
      .from(".soundtracks .content", {
        opacity: 0,
        duration: .15
      })
      .to(".divider span", {
        delay: .5,
        ...(context.conditions.stacked ? { width: "100vw" } : { height: "100vh" }),
        duration: 1,
      });

    return () => {
      gsap.killTweensOf(".divider");
      gsap.set(".divider", { clearProps: "width,height" });
    };
  });

  gsap.timeline({
    scrollTrigger: {
      trigger: soundtracksSection,
      start: "top top",
      end: ostEnd,
      scrub: true,
      // markers: false,
      pin: true,
      toggleActions: "play reverse play reverse",
      onEnterBack: () => {
        if (body.classList.contains("THEBLACK")) {
          document.documentElement.style.setProperty('--background-color', 'var(--the-white)');
        }

        gsap.to(soundtracksSection, {
          opacity: 1,
          duration: .4,
          ease: "power2.out"
        });
      },
      onLeave: () => {
        if (body.classList.contains("THEBLACK")) {
          document.documentElement.style.setProperty('--background-color', 'var(--the-black)');
        }

        gsap.to(soundtracksSection, {
          delay: .4,
          opacity: 0,
          duration: .4,
          ease: "power2.out"
        });
      }
    }
  })
    .from(soundtracksSection, {
      opacity: 0,
      duration: .2,
      ease: 'none'
    })
    .from(".soundtracks .section-title", {
      opacity: 0,
      xPercent: reducedMotion ? 0 : -15,
      duration: .8
    }, "<");

  // the titles follow the scroll with a short delay
  gsap.timeline({
    scrollTrigger: {
      trigger: soundtracksSection,
      start: "top top",
      end: ostEnd,
      scrub: .8
    }
  })
    .fromTo(trackCLeft.querySelector(".style-h1"), {
      opacity: 0,
      xPercent: reducedMotion ? 0 : 150
    },
      {
        opacity: 1,
        xPercent: 0,
        duration: .4,
        ease: "power2.out"
      }, "<")
    .fromTo(trackCRight.querySelector(".style-h1"), {
      opacity: 0,
      xPercent: reducedMotion ? 0 : -150
    },
      {
        opacity: 1,
        xPercent: 0,
        duration: .4,
        ease: "power2.out",
        onComplete: () => {

          let textLeft = document.querySelector(".t-one").textContent;
          let textRight = document.querySelector(".t-two").textContent;

          // if body has no class and first time revealing
          if (textLeft && textRight && !body.classList.length && !headerRevealed) {
            let scrambleTimeout = setTimeout(() => {
              scrambleText(document.querySelector(".t-two"), textRight);
              scrambleText(document.querySelector(".t-one"), textLeft);

              headerRevealed = true;

              trackCLeft.classList.add("normalize-z");
              trackCRight.classList.add("normalize-z");
              clearTimeout(scrambleTimeout);
            }, 400);
          }
        }
      }, "<")
    .to({}, { duration: .4 }); // same length as the section timeline

  const ostContainer = document.querySelector('.soundtracks .container');

  // hover interaction, only when the tracks are side by side
  mm.add(HOVER + " and (min-width: 991.02px)", () => {
    const titles = ".inner .style-h1";
    const skew = reducedMotion ? 0 : 20;

    // side: "left", "right" or null to go back to the middle
    function openTrack(side) {
      ostContainer.classList.toggle("hover-left", side === "left");
      ostContainer.classList.toggle("hover-right", side === "right");

      const leftWidth = side === "left" ? 80 : side === "right" ? 20 : 50;
      const angle = side === "left" ? -skew : side === "right" ? skew : 0;
      const defaults = { duration: reducedMotion ? 0 : .8, ease: "power2.out", overwrite: "auto" };

      gsap.to(trackCLeft, { ...defaults, width: leftWidth + "%", skewX: angle });
      gsap.to(trackCRight, { ...defaults, width: (100 - leftWidth) + "%", skewX: angle });
      gsap.to(titles, { ...defaults, skewX: -angle });
    }

    const openLeft = () => openTrack("left");
    const openRight = () => openTrack("right");
    const close = () => openTrack(null);

    trackCLeft.addEventListener("mouseenter", openLeft);
    trackCRight.addEventListener("mouseenter", openRight);
    trackCs.forEach((track) => track.addEventListener("mouseleave", close));

    return () => {
      trackCLeft.removeEventListener("mouseenter", openLeft);
      trackCRight.removeEventListener("mouseenter", openRight);
      trackCs.forEach((track) => track.removeEventListener("mouseleave", close));
      ostContainer.classList.remove("hover-left", "hover-right");
      gsap.killTweensOf([trackCLeft, trackCRight]);
      gsap.set([trackCLeft, trackCRight], { clearProps: "width,transform" });
      gsap.set(titles, { skewX: 0 });
    };
  });

  gsap.timeline({
    scrollTrigger: {
      trigger: soundtracksSection,
      start: "top center",
      toggleActions: "play resume resume resume"
    }
  })
    .to(body, {
      onStart: () => {
        if (body.classList.contains("THEBLACK")) {

          gsap.to(body, {
            backgroundColor: "var(--the-white)",
            duration: 1.4,
            ease: "power2.out"
          });
        }
      }
    });



  //-----------------------------------------------
  // CLUE

  let clueSection = document.querySelector(".clue");

  if (clueSection) {
    const clueTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: clueSection,
        start: "top center",
        end: "bottom bottom",
        // markers: true,
        scrub: 1,
        toggleActions: "play resume resume reverse",
        onEnter: () => {
          gsap.fromTo(".backdrop-container", {
            opacity: 0
          }, {
            opacity: 1,
            duration: .25,
            ease: "power1.out"
          });
        },
      }
    });

    if (!reducedMotion) {
      clueTimeline.to(".clue-h.slow", {
        y: "-120px"
      });
    }


    // add another transition for the parent container, so as to fade out immediately after scrolling down to footer 
    // (headers take too long to fade-out as they need the stagger for the initial reveal)
    const clueH = document.querySelectorAll(".clue-h");
    const backdrop = document.querySelector(".backdrop");
    const backdropsImg = document.querySelector(".backdrop img");

    // preload the scenes 1.5 screens before the section comes into view
    ScrollTrigger.create({
      trigger: clueSection,
      start: "top 250%",
      once: true,
      onEnter: () => preloadImgs(Array.from(clueH, (clue) => sceneSrc(clue.getAttribute("scene"))))
    });

    mm.add({ hover: HOVER, touch: "not all and " + HOVER }, (context) => {
      if (!clueSection.isConnected) return; // removed once the code is cracked

      // mouse: show the scene on hover
      if (context.conditions.hover) {
        const show = (e) => showClueImage(e.currentTarget);

        clueH.forEach((clue) => {
          clue.addEventListener("mouseenter", show);
          clue.addEventListener("mouseleave", hideClueImage);
        });

        return () => {
          clueH.forEach((clue) => {
            clue.removeEventListener("mouseenter", show);
            clue.removeEventListener("mouseleave", hideClueImage);
          });
          hideClueImage();
        };
      }

      // touch: show the scene while its name crosses the middle of the screen
      const enter = (clue) => {
        showClueImage(clue);
        clue.classList.add("hovered");
      };
      const leave = (clue) => {
        hideClueImage();
        clue.classList.remove("hovered");
      };

      clueH.forEach((clue) => {
        ScrollTrigger.create({
          trigger: clue,
          start: "top 52%",
          end: "+=320px",
          onEnter: () => enter(clue),
          onEnterBack: () => enter(clue),
          onLeave: () => leave(clue),
          onLeaveBack: () => leave(clue)
        });
      });

      return () => clueH.forEach(leave);
    });

    function showClueImage(clue) {
      backdropsImg.src = sceneSrc(clue.getAttribute("scene"));
      backdrop.classList.add("show");
    }

    function hideClueImage() {
      backdrop.classList.remove("show");
    }


  }


  //-----------------------------------------------
  // CODE

  let codeSection = document.querySelector(".code");
  let inputEl = document.querySelector("input");
  let inputMirror = document.querySelector(".input-mirror");

  let tries = 0;

  let keyTimeout;

  inputEl.value = "";

  let lastSequence = false;

  //focus input bar on enter
  gsap.timeline({
    scrollTrigger: {
      trigger: codeSection,
      start: "top center",
      toggleActions: "play resume play reverse",
      onEnter: () => {
        if (canHover) {
          inputEl.click();
        } else {
          // focusing here could open the keyboard while the user is still scrolling
          inputMirror.classList.add("blinking");
        }
        if (document.querySelector(".code-message h2")) {
          scrambleText(document.querySelector(".code-message h2"), "CRACK THE CODE:");
        }

      },
      onLeaveBack: () => {
        if (document.querySelector(".clue")) {
          document.querySelector(".clue").click();
        }

        if (document.querySelector("body").classList.contains("THEBLACK")) {
          document.documentElement.style.setProperty('--background-color', 'var(--the-white)');
          document.documentElement.style.setProperty('--header-color', 'var(--the-black)');
          document.documentElement.style.setProperty('--text-border-bg-color', 'var(--the-white)');

          document.querySelector(".t-one").innerHTML = "easy";
          document.querySelector(".t-two").innerHTML = "kiss \nyour lips";

          let imgArray = document.querySelectorAll(".member img");
          for (let i = 1; i < 6; i++) {
            imgArray[i - 1].src = unlockedMemberSrc(i);
          }
        }
      }
    }
  })
    .fromTo(inputMirror, {
      opacity: 0,
    }, {
      opacity: 1,
      delay: .3,
      duration: 1,
      ease: "power1.out"
    }, "<")
    .from(".code-message-wrapper", {
      opacity: 0,
      delay: .15,
      duration: 1.2,
      ease: "power2.in"
    }, "<")
    .to(".code-message-wrapper", {
      opacity: 0,
      delay: 6,
      duration: 1.5,
      ease: "power2.out"
    });

  codeSection.addEventListener("click", function (e) {
    e.stopPropagation();

    inputEl.focus({ preventScroll: true }); // the browser would jump to it otherwise

    // animate blinking input bar
    inputMirror.classList.add("blinking");
    inputMirror.classList.remove("solid");
  });


  inputEl.addEventListener("input", function (e) {
    e.stopPropagation();

    // Stop processing if correct answer already found
    if (lastSequence) {
      return;
    }

    // solid input bar
    inputMirror.classList.add("solid");
    inputMirror.classList.remove("blinking");

    // bar back to blinking if no writting after a while
    clearTimeout(keyTimeout);
    keyTimeout = setTimeout(() => {
      inputMirror.classList.add("blinking");
      inputMirror.classList.remove("solid");
    }, 400);

    // update mirror until a correct answer is activated
    if(codename==="") {
      inputMirror.innerHTML = inputEl.value;
    }

    const regex = /[a-zA-Z]+/;

    // check if input contains letters
    if (regex.test(inputEl.value) && !lastSequence) {
      //console.log("alphabetical chars input");
      tries += 1;
    }

    if (tries >= 2) {
      tries = 0;
      let tipMessage = gsap.timeline().to(".code-tip", {
        delay: 0.5,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
      })
        .to(".code-tip", {
          delay: 4,
          opacity: 0,
          duration: 1,
          ease: "power3.out"
        });
    }

    if ((inputEl.value == "210512" || inputEl.value === "120521" || inputEl.value == "220705" || inputEl.value == "050722") && !lastSequence) {
      lastSequence = true;

      // Set codename immediately to prevent further input mirroring
      if (inputEl.value == "210512" || inputEl.value === "120521") {
        codename = "THEBLACK";
      } else if (inputEl.value == "220705" || inputEl.value == "050722") {
        codename = "MERMAID";
      }

      // start loading only the unlocked video, inside the input event so that
      // Safari counts it as started by the user
      const unlockedVideo = document.querySelector(codename === "THEBLACK" ? "#vid1" : "#vid2");
      unlockedVideo.preload = "auto";
      unlockedVideo.load();

      if (codename === "THEBLACK") {
        preloadImgs([1, 2, 3, 4, 5].map(unlockedMemberSrc));
      }

      clearTimeout(keyTimeout);

      inputMirror.classList.remove("blinking");
      inputMirror.classList.remove("solid");

      gsap.timeline().to(inputMirror, {
        color: "var(--the-white)",
        textStroke: "0rem rgb(255,255,255) !important",
        duration: 1.2,
        ease: "power2.out",
        onComplete: () => {

          document.querySelector(".code-message-wrapper").remove();
          let newMsg = document.createElement("h2");
          newMsg.classList.add("msg");

          if (inputEl.value == "210512" || inputEl.value === "120521" || inputEl.value == "220705" || inputEl.value == "050722") {
            let keyTimeout = setTimeout(() => {
              document.querySelector(".code .container").style.display = "none";
              document.querySelector(".input-container").remove();
              document.querySelector(".code .overlay").remove();
              clearTimeout(keyTimeout);
            }, 5000);

            document.querySelector(".clue").remove();
            ScrollTrigger.refresh();
          }

          if (inputEl.value == "210512" || inputEl.value === "120521") {
            document.querySelector('#vid1').play().catch(err => {
              console.warn('Autoplay blocked:', err);
            });

          } else if (inputEl.value == "220705" || inputEl.value == "050722") {
            document.documentElement.style.setProperty('--background-color', '#46D9E9');
            document.documentElement.style.setProperty('--header-color', '#46D9E9');
            document.documentElement.style.setProperty('--subheader-color', '#46D9E9');

            // document.querySelector(".cursor-container").remove();
            document.querySelector('main').remove();
            ScrollTrigger.refresh();

            document.querySelector('#vid2').play().catch(err => {
              console.warn('Autoplay blocked:', err);
            });
          }

          newMsg.innerHTML = "codename: " + codename;
          document.querySelector(".code-message").append(newMsg);

          gsap.timeline().fromTo(newMsg, {
            opacity: 0
          },
            {
              opacity: 1,
              duration: 1,
              ease: "power4.out",
              onComplete: () => {
                document.querySelector("body").classList.add(codename);
                ScrollTrigger.refresh();
              }
            })
            .to(newMsg, {
              opacity: 0,
              delay: 1.25,
              duration: 1
            });

        }
      }).to("#video", {
        delay: 1,
        opacity: 1,
        duration: 1.8,
        ease: "power3.out"
      }, ">").to(".code .overlay", {
        opacity: 0,
        delay: 2,
        duration: 2.5,
        ease: "power4.out"
      }, "<").to(inputMirror, {
        delay: .1,
        duration: .2,
        opacity: 0,
        filter: "blur(10px)"
      }, "<").to(inputEl, {
        opacity: 0,
        duration: .2
      }, "<");
    }

  });

  //-----------------------------------------------
  // MOUSE FOLLOWER

  mm.add({ hover: HOVER, touch: "not all and " + HOVER }, (context) => {
    if (context.conditions.hover) {
      let moveX, moveY;

      const follow = (e) => {
        if (!cursorActive) return;

        if (!moveX) {
          gsap.set(mouse, { transformOrigin: "center" });
          moveX = gsap.quickTo(mouse, "x", { duration: .5, ease: "power3.out" });
          moveY = gsap.quickTo(mouse, "y", { duration: .5, ease: "power3.out" });
        }
        moveX(e.clientX + 5);
        moveY(e.clientY - 35);
      };

      window.addEventListener("mousemove", follow);
      return () => window.removeEventListener("mousemove", follow);
    }

    // touch: the asterisk stays next to the title, also after rotating the device
    const place = () => {
      if (cursorActive && heroSection.isConnected) {
        gsap.set(mouse, placeMouse());
      }
    };

    ScrollTrigger.addEventListener("refresh", place);
    return () => ScrollTrigger.removeEventListener("refresh", place);
  });


  // TEXT SCRAMBLER
  function scrambleText(el, codeMessageText) {
    if (reducedMotion) {
      el.textContent = codeMessageText;
      return;
    }

    let interval = 0;
    const mixer = "I'LL#MAKE?IT?LOOK_GOODFOR>YA";
    let iteration = 0;

    clearInterval(interval);

    interval = setInterval(() => {
      el.textContent = el.textContent.split("")
        .map((letter, index) => {
          if (index < iteration) {
            return codeMessageText[index];
          }

          return mixer[Math.floor(Math.random() * codeMessageText.length / 2)]
        })
        .join("");

      if (iteration >= codeMessageText.length) {
        clearInterval(interval);
        interval = 0;
      }

      iteration += 1 / 3;
    }, 30);
  }


  // FOOTER
  createMarquee(document.querySelector(".footer-marquee"), { loopItems: 1, startLoops: 2, duration: 50 });

}); //document onload