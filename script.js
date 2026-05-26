const uploadBox = document.getElementById('upload-box');
const fileInput = document.getElementById('file-input');
const userImage = document.getElementById('user-image');
const frameContainer = document.getElementById('frame-container');
const zoomSlider = document.getElementById('zoom-slider');
const controls = document.getElementById('controls');
const nameInput = document.getElementById('name-input');
const displayName = document.getElementById('display-name');
const downloadBtn = document.getElementById('download-btn');

let isDragging = false;
let startX, startY;
let currentX = 0, currentY = 0;
let scale = 1;

// ১. আপলোড বক্সে ক্লিক করলে ফাইল ইনপুট ট্রিগার হবে
if(uploadBox) {
    uploadBox.addEventListener('click', () => fileInput.click());
}

// ২. ফাইল সিলেক্ট হলে প্রিভিউতে সেট করা
if(fileInput) {
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                userImage.src = event.target.result;
                userImage.classList.remove('hidden');
                if(controls) controls.classList.remove('hidden');
                
                userImage.onload = function() {
                    // শুরুতে ছবি মাঝখানে পজিশন করা
                    currentX = (frameContainer.clientWidth - userImage.clientWidth) / 2;
                    currentY = (frameContainer.clientHeight - userImage.clientHeight) / 2;
                    scale = 1;
                    if(zoomSlider) zoomSlider.value = 1;
                    updateImageTransform();
                }
            }
            reader.readAsDataURL(file);
        }
    });
}

// ৩. জুম স্লাইডার লজিক
if(zoomSlider) {
    zoomSlider.addEventListener('input', function() {
        scale = parseFloat(this.value);
        updateImageTransform();
    });
}

// ৪. ইনপুট ফিল্ডে নাম লিখলে লাইভ দেখানো
if(nameInput && displayName) {
    nameInput.addEventListener('input', function() {
        displayName.textContent = this.value;
    });
}

// ৫. ড্র্যাগ লজিক
function startDrag(e) {
    if (!userImage.src || userImage.classList.contains('hidden')) return;
    isDragging = true;
    const pageX = e.pageX || (e.touches && e.touches[0].pageX);
    const pageY = e.pageY || (e.touches && e.touches[0].pageY);
    startX = pageX - currentX;
    startY = pageY - currentY;
}

function doDrag(e) {
    if (!isDragging) return;
    const pageX = e.pageX || (e.touches && e.touches[0].pageX);
    const pageY = e.pageY || (e.touches && e.touches[0].pageY);
    currentX = pageX - startX;
    currentY = pageY - startY;
    updateImageTransform();
}

function stopDrag() {
    isDragging = false;
}

function updateImageTransform() {
    if(userImage) {
        userImage.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scale})`;
    }
}

if(frameContainer) {
    frameContainer.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', doDrag);
    window.addEventListener('mouseup', stopDrag);
    frameContainer.addEventListener('touchstart', startDrag, { passive: true });
    window.addEventListener('touchmove', doDrag, { passive: false });
    window.addEventListener('touchend', stopDrag);
}


// ─── 🛠️ ৬. ৮০০ x ৮০০ পিক্সেল সাইজে ইমেজ ডাউনলোড করার মেইন ফাংশন ───
if(downloadBtn) {
    downloadBtn.addEventListener('click', function() {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');

        const containerWidth = frameContainer.clientWidth;
        const ratio = 800 / containerWidth;

        // মেইন ফ্রেম এবং ইউজারের ছবি দুটিকেই প্রমিজের মাধ্যমে লোড করা নিশ্চিত করা হচ্ছে
        const loadUserImg = new Promise((resolve) => {
            if (userImage.src && !userImage.classList.contains('hidden')) {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = userImage.src;
            } else {
                resolve(null);
            }
        });

        const loadFrameImg = new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = 'assets/eid-card.png';
        });

        // দুটি ছবিই যখন ব্রাউজারে সম্পূর্ণ লোড হবে, তখন ক্যানভাস ড্রয়িং শুরু হবে
        Promise.all([loadUserImg, loadFrameImg]).then(([uImg, fImg]) => {
            
            // ১. ব্যাকগ্রাউন্ড বা ইউজারের ছবি ড্র করা
            if (uImg) {
                ctx.save();
                // প্রিভিউ স্ক্রিনের CSS ট্রান্সফর্মের সাথে ম্যাচ করানোর নিখুঁত গাণিতিক সমীকরণ
                const cx = (currentX + userImage.clientWidth / 2) * ratio;
                const cy = (currentY + userImage.clientHeight / 2) * ratio;
                
                ctx.translate(cx, cy);
                ctx.scale(scale, scale);
                
                const w = userImage.clientWidth * ratio;
                const h = userImage.clientHeight * ratio;
                
                ctx.drawImage(uImg, -w / 2, -h / 2, w, h);
                ctx.restore();
            } else {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, 800, 800);
            }

            // ২. মেইন ফ্রেম ইমেজ ড্র করা (ইউজারের ছবির ওপরে বসবে)
            ctx.drawImage(fImg, 0, 0, 800, 800);

            // ৩. গোল্ডেন টেক্সট বা নাম যোগ করা
            const textToDraw = nameInput ? nameInput.value.trim() : "";
            if (textToDraw !== "") {
                ctx.save(); 
                
                ctx.fillStyle = "#ecd599"; // গোল্ডেন কালার
                ctx.font = "bold 40px 'Hind Siliguri', 'Kalpurush', sans-serif"; 
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                // ড্রপ শ্যাডো
                ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
                ctx.shadowBlur = 6;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 3;

                // ক্যানভাসে টেক্সটের ওয়াই (Y) পজিশন ফিক্সড (৬৬০)
                ctx.fillText(textToDraw, 400, 550); 
                
                ctx.restore(); 
            }

            // ৪. ফাইনাল ডাউনলোড ট্রিগার
            const link = document.createElement('a');
            link.download = 'banglabazar-profile-frame.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });
}









