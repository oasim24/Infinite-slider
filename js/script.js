const slider = document.querySelector('.slider-container');
let slides = document.querySelectorAll('.slide');

const firstClone = slides[0].cloneNode(true);
const lastClone = slides[slides.length - 1].cloneNode(true);
firstClone.id = "first-clone";
lastClone.id = "last-clone";

slider.appendChild(firstClone);
slider.insertBefore(lastClone, slides[0]);

slides = document.querySelectorAll('.slide');

let currentSlide = 1;
let autoSlideInterval;
let isPointerDown = false;
let startX = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let isDragging = false;
let animationID;
let isTransitioning = false;

const dotsContainer = document.querySelector('.dots');
let dots = [];

// -------- Init Slides --------
function initSlides() {
  goToSlide(currentSlide, false);
}
initSlides();

// -------- Slide Functions --------
function goToSlide(index, transition = true) {
  if (isTransitioning && transition) return;
  if (transition) isTransitioning = true;

  slides.forEach((slide, i) => {
    slide.style.transition = transition ? "transform 0.4s ease" : "none";
    slide.style.transform = `translateX(${100 * (i - index)}%)`;
  });

  if (transition) {
    setTimeout(() => isTransitioning = false, 400);
  }
  
  updateDots();
}

function nextSlide() {
  currentSlide++;
  goToSlide(currentSlide);
}

function prevSlide() {
  currentSlide--;
  goToSlide(currentSlide);
}

// -------- Infinite Loop Handling --------
slider.addEventListener("transitionend", () => {
  if (slides[currentSlide].id === "first-clone") {
    currentSlide = 1;
    goToSlide(currentSlide, false);
  }
  if (slides[currentSlide].id === "last-clone") {
    currentSlide = slides.length - 2;
    goToSlide(currentSlide, false);
  }
});

// -------- Controls --------
document.getElementById('next').addEventListener('click', () => {
  nextSlide();
  resetAutoSlide();
});
document.getElementById('prev').addEventListener('click', () => {
  prevSlide();
  resetAutoSlide();
});

// -------- Auto Slide --------
function startAutoSlide() {
  autoSlideInterval = setInterval(nextSlide, 3000);
}
function resetAutoSlide() {
  clearInterval(autoSlideInterval);
  startAutoSlide();
}
startAutoSlide();

// -------- Drag / Touch Support --------
slider.addEventListener('pointerdown', touchStart);
slider.addEventListener('pointermove', touchMove);
slider.addEventListener('pointerup', touchEnd);
slider.addEventListener('pointercancel', touchEnd);
slider.addEventListener('dragstart', (e) => e.preventDefault());

function touchStart(event) {
  isPointerDown = true;
  startX = event.clientX;
  prevTranslate = 0;
  clearInterval(autoSlideInterval);
  slider.setPointerCapture(event.pointerId);
}

function touchMove(event) {
  if (!isPointerDown) return;
  const diff = event.clientX - startX;
  slides.forEach((slide, i) => {
    slide.style.transition = "none";
    slide.style.transform = `translateX(${100 * (i - currentSlide) + diff / slider.offsetWidth * 100}%)`;
  });
}

function touchEnd(event) {
  if (!isPointerDown) return;
  isPointerDown = false;
  const diff = startX - event.clientX;

  if (Math.abs(diff) > 50) {
    diff > 0 ? nextSlide() : prevSlide();
  } else {
    goToSlide(currentSlide);
  }
  resetAutoSlide();
}

// -------- Dots --------
function createDots() {
  dotsContainer.innerHTML = '';
  dots = Array.from({ length: slides.length - 2 }, (_, i) => {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    dot.addEventListener('click', () => {
      currentSlide = i + 1;
      goToSlide(currentSlide);
      resetAutoSlide();
    });
    dotsContainer.appendChild(dot);
    return dot;
  });
  updateDots();
}

function updateDots() {
  dots.forEach(dot => dot.classList.remove('active'));
  let realIndex = currentSlide;
  if (slides[currentSlide].id === "first-clone") realIndex = 1;
  if (slides[currentSlide].id === "last-clone") realIndex = slides.length - 2;
  dots[realIndex - 1]?.classList.add('active');
}

createDots();
