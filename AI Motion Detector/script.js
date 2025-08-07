        const video = document.getElementById('video');
        const popup = document.getElementById('popup');
        const alertSound = document.getElementById('alertSound');
        let previousFrame = null;
        let motionCooldown = false;
        
        async function startCamera() {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            video.srcObject = stream;
        }
        
        function detectMotion() {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const currentFrame = context.getImageData(0, 0, canvas.width, canvas.height);
            
            if (previousFrame && !motionCooldown) {
                let motionDetected = false;
                const threshold = 50;
                let motionCount = 0;
                
                for (let i = 0; i < currentFrame.data.length; i += 4) {
                    const diff = Math.abs(currentFrame.data[i] - previousFrame.data[i]) +
                                 Math.abs(currentFrame.data[i + 1] - previousFrame.data[i + 1]) +
                                 Math.abs(currentFrame.data[i + 2] - previousFrame.data[i + 2]);
                    if (diff > threshold) {
                        motionCount++;
                    }
                }
                
                if (motionCount > 5000) { // Adjust sensitivity by changing this value
                    motionDetected = true;
                }
                
                if (motionDetected) {
                    popup.style.display = 'block';
                    alertSound.play();
                    motionCooldown = true;
                    setTimeout(() => {
                        popup.style.display = 'none';
                        motionCooldown = false;
                    }, 3000);
                }
            }
            previousFrame = currentFrame;
        }
        
        video.addEventListener('play', () => {
            setInterval(detectMotion, 300);
        });
        
        startCamera();