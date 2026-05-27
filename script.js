// একটি রিইউজেবল ক্লাস যা প্রতিটি কার্ডকে ডাইনামিকালি হ্যান্ডেল করবে
class ProfileGenerator {
    // constructor-এ ডাইনামিক ভেরিয়েবলগুলো যুক্ত করা হলো
    constructor(suffix, frameImagePath, textColor, textYPosition) {
        this.suffix = suffix;
        this.frameImagePath = frameImagePath;
        this.textColor = textColor;
        this.textYPosition = textYPosition;

        this.uploadBox = document.getElementById(`upload-box-${suffix}`);
        this.fileInput = document.getElementById(`file-input-${suffix}`);
        this.userImage = document.getElementById(`user-image-${suffix}`);
        this.frameContainer = document.getElementById(`frame-container-${suffix}`);
        this.zoomSlider = document.getElementById(`zoom-slider-${suffix}`);
        this.controls = document.getElementById(`controls-${suffix}`);
        this.nameInput = document.getElementById(`name-input-${suffix}`);
        this.displayName = document.getElementById(`display-name-${suffix}`);
        this.downloadBtn = document.getElementById(`download-btn-${suffix}`);

        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.scale = 1;

        this.init();
    }

    init() {
        if (this.uploadBox) {
            this.uploadBox.addEventListener('click', () => this.fileInput.click());
        }

        if (this.fileInput) {
            this.fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        this.userImage.src = event.target.result;
                        this.userImage.classList.remove('hidden');
                        if (this.controls) this.controls.classList.remove('hidden');
                        
                        this.userImage.onload = () => {
                            this.currentX = (this.frameContainer.clientWidth - this.userImage.clientWidth) / 2;
                            this.currentY = (this.frameContainer.clientHeight - this.userImage.clientHeight) / 2;
                            this.scale = 1;
                            if (this.zoomSlider) this.zoomSlider.value = 1;
                            this.updateImageTransform();
                        };
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        if (this.zoomSlider) {
            this.zoomSlider.addEventListener('input', (e) => {
                this.scale = parseFloat(e.target.value);
                this.updateImageTransform();
            });
        }

        if (this.nameInput && this.displayName) {
            this.nameInput.addEventListener('input', (e) => {
                this.displayName.textContent = e.target.value;
            });
        }

        if (this.frameContainer) {
            this.frameContainer.addEventListener('mousedown', (e) => this.startDrag(e));
            this.frameContainer.addEventListener('touchstart', (e) => this.startDrag(e), { passive: true });

            window.addEventListener('mousemove', (e) => this.doDrag(e));
            window.addEventListener('touchmove', (e) => this.doDrag(e), { passive: false });

            window.addEventListener('mouseup', () => this.stopDrag());
            window.addEventListener('touchend', () => this.stopDrag());
        }

        if (this.downloadBtn) {
            this.downloadBtn.addEventListener('click', () => this.downloadCanvas());
        }
    }

    startDrag(e) {
        if (!this.userImage.src || this.userImage.classList.contains('hidden')) return;
        this.isDragging = true;
        const pageX = e.pageX || (e.touches && e.touches[0].pageX);
        const pageY = e.pageY || (e.touches && e.touches[0].pageY);
        this.startX = pageX - this.currentX;
        this.startY = pageY - this.currentY;
    }

    doDrag(e) {
        if (!this.isDragging) return;
        const pageX = e.pageX || (e.touches && e.touches[0].pageX);
        const pageY = e.pageY || (e.touches && e.touches[0].pageY);
        this.currentX = pageX - this.startX;
        this.currentY = pageY - this.startY;
        this.updateImageTransform();
    }

    stopDrag() {
        this.isDragging = false;
    }

    updateImageTransform() {
        if (this.userImage) {
            this.userImage.style.transform = `translate(${this.currentX}px, ${this.currentY}px) scale(${this.scale})`;
        }
    }

    downloadCanvas() {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');

        const containerWidth = this.frameContainer.clientWidth;
        const ratio = 800 / containerWidth;

        const loadUserImg = new Promise((resolve) => {
            if (this.userImage.src && !this.userImage.classList.contains('hidden')) {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = this.userImage.src;
            } else {
                resolve(null);
            }
        });

        const loadFrameImg = new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = this.frameImagePath; // ডাইনামিক পাথ কাজ করবে
        });

        Promise.all([loadUserImg, loadFrameImg]).then(([uImg, fImg]) => {
            if (uImg) {
                ctx.save();
                const cx = (this.currentX + this.userImage.clientWidth / 2) * ratio;
                const cy = (this.currentY + this.userImage.clientHeight / 2) * ratio;
                
                ctx.translate(cx, cy);
                ctx.scale(this.scale, this.scale);
                
                const w = this.userImage.clientWidth * ratio;
                const h = this.userImage.clientHeight * ratio;
                
                ctx.drawImage(uImg, -w / 2, -h / 2, w, h);
                ctx.restore();
            } else {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, 800, 800);
            }

            ctx.drawImage(fImg, 0, 0, 800, 800);

            const textToDraw = this.nameInput ? this.nameInput.value.trim() : "";
            if (textToDraw !== "") {
                ctx.save(); 
                ctx.fillStyle = this.textColor; // ডাইনামিক কালার কোড
                
                // এখানে 'bold' লেখাটি সরিয়ে নরমাল ফন্ট (40px) সেট করা হয়েছে
                ctx.font = "bold 40px 'Hind Siliguri', 'Kalpurush', sans-serif"; 
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
                ctx.shadowBlur = 4;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 2;

                // ডাইনামিক Y-অক্ষ পজিশন অনুযায়ী টেক্সট প্রিন্ট হবে
                ctx.fillText(textToDraw, 400, this.textYPosition); 
                ctx.restore(); 
            }

            const link = document.createElement('a');
            link.download = `banglabazar-profile-card-${this.suffix}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    }
}

// প্রতিটি কার্ডের জন্য আলাদা সেটিংস সহ অবজেক্ট জেনারেট করা হলো
document.addEventListener('DOMContentLoaded', () => {
    // কার্ড ১: সাফিক্স '1', পাথ, গোল্ডেন কালার, এবং Y পজিশন নিচ থেকে ২৮% এর জন্য ৫৭৫
    new ProfileGenerator('1', 'assets/eid-card.png', '#ecd599', 550); 
    
    // কার্ড ২: সাফিক্স '2', সঠিক পাথ, ডার্ক টিল কালার (#004749), এবং নিচে নামানো Y পজিশন ৬০০ (যা স্ক্রিনের bottom-[25%] এর সমান)
    new ProfileGenerator('2', 'assets/Eid Card 2.png', '#004749', 440); 
});