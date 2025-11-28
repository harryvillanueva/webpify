
        // Inicializar iconos
        lucide.createIcons();

        // Referencias al DOM
        const fileInput = document.getElementById('fileInput');
        const dropZone = document.getElementById('dropZone');
        const resultsArea = document.getElementById('resultsArea');
        const qualityInput = document.getElementById('quality');
        const qualityValue = document.getElementById('qualityValue');

        // Actualizar etiqueta de calidad
        qualityInput.addEventListener('input', (e) => {
            const val = Math.round(e.target.value * 100);
            qualityValue.textContent = `${val}%`;
        });

        // Efectos visuales para Drag & Drop
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.add('border-blue-500', 'bg-slate-700/50');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.remove('border-blue-500', 'bg-slate-700/50');
            });
        });

        // Manejar selección de archivos (input o drop)
        fileInput.addEventListener('change', handleFiles);
        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            handleFiles({ target: { files: files } });
        });

        function handleFiles(e) {
            const files = Array.from(e.target.files);
            
            if (files.length > 0) {
                resultsArea.classList.remove('hidden');
                files.forEach(processFile);
            }
        }

        // Función principal de conversión
        function processFile(file) {
            // Validar que sea imagen
            if (!file.type.match('image.*')) return;

            const reader = new FileReader();

            reader.onload = function(event) {
                const img = new Image();
                img.src = event.target.result;

                img.onload = function() {
                    // 1. Crear un Canvas en memoria (no visible)
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;

                    // 2. Dibujar la imagen original en el canvas
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    // 3. Convertir el contenido del canvas a WebP
                    // El método toBlob es más eficiente para archivos grandes que toDataURL
                    const quality = parseFloat(qualityInput.value);
                    
                    canvas.toBlob((blob) => {
                        if (blob) {
                            createResultCard(file, blob, img.src);
                        }
                    }, 'image/webp', quality);
                }
            }
            reader.readAsDataURL(file);
        }

        // Crear la tarjeta visual con el resultado
        function createResultCard(originalFile, webpBlob, originalPreviewSrc) {
            const webpUrl = URL.createObjectURL(webpBlob);
            
            // Calcular ahorro de espacio
            const originalSize = (originalFile.size / 1024).toFixed(1);
            const newSize = (webpBlob.size / 1024).toFixed(1);
            const savings = Math.round(((originalFile.size - webpBlob.size) / originalFile.size) * 100);
            const isSavingsPositive = savings > 0;

            const card = document.createElement('div');
            card.className = 'bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-lg animate-fade-in flex flex-col';
            
            card.innerHTML = `
                <div class="h-48 overflow-hidden bg-slate-900 relative group">
                    <img src="${webpUrl}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="Preview">
                    <div class="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                        WebP
                    </div>
                </div>
                
                <div class="p-4 flex-1 flex flex-col">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="font-medium text-slate-200 truncate pr-2" title="${originalFile.name}">${originalFile.name}</h3>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-4 bg-slate-900/50 p-2 rounded-lg">
                        <div>
                            <span class="block text-slate-500">Original</span>
                            <span class="font-mono text-slate-300">${originalSize} KB</span>
                        </div>
                        <div>
                            <span class="block text-slate-500">WebP</span>
                            <span class="font-mono ${isSavingsPositive ? 'text-green-400' : 'text-yellow-400'}">${newSize} KB</span>
                        </div>
                    </div>

                    ${isSavingsPositive 
                        ? `<div class="text-xs text-green-400 mb-4 flex items-center gap-1"><i data-lucide="trending-down" class="w-3 h-3"></i> Ahorro del ${savings}%</div>` 
                        : `<div class="text-xs text-yellow-400 mb-4">El archivo es más grande (baja la calidad)</div>`
                    }

                    <a href="${webpUrl}" download="${originalFile.name.split('.')[0]}.webp" 
                       class="mt-auto flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-500 text-white py-2 px-4 rounded-lg transition-colors font-medium">
                        <i data-lucide="download" class="w-4 h-4"></i> Descargar WebP
                    </a>
                </div>
            `;

            resultsArea.prepend(card);
            lucide.createIcons(); // Refrescar iconos para el nuevo elemento
        }
    