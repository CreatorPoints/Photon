document.getElementById("store").addEventListener("click", () => {
    window.open("https://photon.dino.icu/store", "_self");
});

const heroTrack = document.querySelector('.hero-track');
const hero = document.querySelector('.hero');
const heroImg = document.querySelector('.hero img');
const heroText = document.querySelector('.hero-text');
const sectionsTrack = document.querySelector('.sections-track');
const stagePanels = ['#aboutus', '#games', '#animations', '#team', '#news', '#contact']
    .map(id => document.querySelector(id))
    .filter(Boolean);
const orbitalNav = document.querySelector('.orbital-nav');
const orbitNodes = document.querySelectorAll('.orbit-node');
const aboutSection = document.querySelector('.aboutus');
const SHIFT_X = 60;
let ticking = false;
let isSnapping = false;
let snapTimer = null;
let hasSnappedThisTouch = false;

function getTopOffset() {
    const topbar = document.querySelector('.topbar');
    return topbar ? topbar.offsetHeight : 70;
}

function updateSectionFocus() {
    const topOff = getTopOffset();
    const stageH = window.innerHeight - topOff;
    const trackTop = sectionsTrack.getBoundingClientRect().top;
    const totalScrollable = sectionsTrack.offsetHeight - stageH;
    const rawProgress = (topOff - trackTop) / totalScrollable;
    const stageIndex = Math.max(0, Math.min(stagePanels.length - 1, rawProgress * (stagePanels.length - 1)));
    const activeIdx = Math.round(stageIndex);
    stagePanels.forEach((panel, i) => {
        const diff = i - stageIndex;
        const abs = Math.abs(diff);
        if (abs >= 1) {
            panel.style.opacity = '0';
            panel.style.filter = 'blur(12px)';
            panel.style.transform = `translateY(${diff > 0 ? SHIFT_X : -SHIFT_X}px)`;
            panel.classList.remove('active-panel');
        } else {
            const cleanDiff = abs < 0.02 ? 0 : diff;
            const cleanAbs = Math.abs(cleanDiff);
            panel.style.transform = `translateY(${cleanDiff * SHIFT_X}px)`;
            panel.style.filter = cleanAbs === 0 ? 'none' : `blur(${cleanAbs * 12}px)`;
            panel.style.opacity = 1 - cleanAbs;
            panel.classList.toggle('active-panel', abs < 0.5);
        }
    });
    if (stageIndex < 0.6 && trackTop <= topOff + stageH * 0.5) {
        aboutSection.classList.add('show');
    }
    const activeId = `#${stagePanels[activeIdx].id}`;
    orbitNodes.forEach(node => {
        node.classList.toggle('active', node.dataset.target === activeId);
    });
}

function toggleOrbitalVisibility() {
    if (window.scrollY > heroTrack.offsetHeight - hero.offsetHeight * 0.6) {
        orbitalNav.classList.add('visible');
    } else {
        orbitalNav.classList.remove('visible');
    }
}

function updateScrollAnimations() {
    const scrollY = window.scrollY;
    const scrollDist = heroTrack.offsetHeight - hero.offsetHeight;
    const progress = Math.min(Math.max(scrollY / scrollDist, 0), 1);
    const scale = 1.05 + progress * 0.45;
    const blur = progress * 16;
    const imgOpa = 1 - progress * 0.65;
    heroImg.style.transform = `scale(${scale})`;
    heroImg.style.filter = `blur(${blur}px)`;
    heroImg.style.opacity = imgOpa;
    heroText.style.transform = `translateY(${-progress * 80}px)`;
    heroText.style.opacity = 1 - progress * 1.4;
    updateSectionFocus();
    toggleOrbitalVisibility();
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(updateScrollAnimations);
        ticking = true;
    }
}, { passive: true });

function getSnapPositions() {
    const topOff = getTopOffset();
    const stageH = window.innerHeight - topOff;
    const totalScrollable = sectionsTrack.offsetHeight - stageH;
    const trackPageTop = sectionsTrack.getBoundingClientRect().top + window.scrollY;
    const positions = [0];
    for (let i = 0; i < stagePanels.length; i++) {
        positions.push((trackPageTop - topOff) + (i / (stagePanels.length - 1)) * totalScrollable);
    }
    return positions;
}

function snapToStep(stepIndex) {
    const positions = getSnapPositions();
    const clamped = Math.max(0, Math.min(positions.length - 1, stepIndex));
    const targetY = positions[clamped];
    isSnapping = true;
    clearTimeout(snapTimer);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    snapTimer = setTimeout(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        isSnapping = false;
        updateScrollAnimations();
    }, 700);
}

function getCurrentNearestStep() {
    const positions = getSnapPositions();
    const currentY = window.scrollY;
    let nearestIdx = 0;
    let minDiff = Infinity;
    positions.forEach((pos, idx) => {
        const diff = Math.abs(currentY - pos);
        if (diff < minDiff) {
            minDiff = diff;
            nearestIdx = idx;
        }
    });
    return nearestIdx;
}

window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 10) return;
    e.preventDefault();
    if (isSnapping) return;
    const currentStep = getCurrentNearestStep();
    const direction = e.deltaY > 0 ? 1 : -1;
    snapToStep(currentStep + direction);
}, { passive: false });

let touchStartY = 0;
window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
    hasSnappedThisTouch = false;
}, { passive: true });

window.addEventListener('touchmove', (e) => {
    const deltaY = touchStartY - e.touches[0].clientY;
    if (Math.abs(deltaY) < 30) return;
    e.preventDefault();
    if (isSnapping || hasSnappedThisTouch) return;
    hasSnappedThisTouch = true;
    const currentStep = getCurrentNearestStep();
    const direction = deltaY > 0 ? 1 : -1;
    snapToStep(currentStep + direction);
}, { passive: false });

window.addEventListener('touchend', () => {
    hasSnappedThisTouch = false;
}, { passive: true });

window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        if (!isSnapping) snapToStep(getCurrentNearestStep() + 1);
    } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        if (!isSnapping) snapToStep(getCurrentNearestStep() - 1);
    }
});

function scrollToStageSection(targetId) {
    const idx = stagePanels.findIndex(p => `#${p.id}` === targetId);
    if (idx !== -1) {
        snapToStep(idx + 1);
    }
}

document.querySelectorAll('.navbar a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (stagePanels.some(p => `#${p.id}` === targetId)) {
            e.preventDefault();
            scrollToStageSection(targetId);
        }
    });
});

document.querySelector('.brand').addEventListener('click', (e) => {
    e.preventDefault();
    snapToStep(0);
});

orbitNodes.forEach(node => {
    node.addEventListener('click', () => {
        scrollToStageSection(node.dataset.target);
    });
});

window.addEventListener('load', () => {
    if (window.location.hash) {
        scrollToStageSection(window.location.hash);
        history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    updateScrollAnimations();
});

updateScrollAnimations();