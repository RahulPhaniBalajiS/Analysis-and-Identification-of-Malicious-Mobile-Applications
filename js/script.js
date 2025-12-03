// Malicious App Scanner JavaScript
class MalwareScanner {
    constructor() {
        this.files = [];
        this.scanInProgress = false;
        this.scanResults = {};
        this.threatPatterns = [
            'Trojan.AndroidOS.FakeApp',
            'Adware.Android.Generic',
            'Spyware.Android.Monitor',
            'Backdoor.Android.Remote',
            'Rootkit.Android.Stealth',
            'Ransomware.Android.Crypto',
            'Banking.Trojan.Android'
        ];
        
        this.initializeUI();
        this.bindEvents();
        this.startMatrixRain();
        this.updateTime();
    }

    initializeUI() {
        // Update current time
        setInterval(() => this.updateTime(), 1000);
        
        // Initialize tooltips and animations
        this.initializeAnimations();
        
        // Show loading overlay briefly
        setTimeout(() => {
            document.getElementById('loadingOverlay').classList.add('hidden');
        }, 2000);
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const currentTimeEl = document.getElementById('currentTime');
        const lastUpdateEl = document.getElementById('lastUpdate');
        
        if (currentTimeEl) currentTimeEl.textContent = timeString;
        if (lastUpdateEl) lastUpdateEl.textContent = timeString;
    }

    bindEvents() {
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');
        const scanButton = document.getElementById('scanButton');

        // File upload events
        dropZone.addEventListener('click', () => fileInput.click());
        dropZone.addEventListener('dragover', this.handleDragOver.bind(this));
        dropZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        dropZone.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Scan button
        scanButton.addEventListener('click', this.startScan.bind(this));

        // Checkbox events
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', this.updateCheckbox.bind(this));
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        document.getElementById('dropZone').classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        document.getElementById('dropZone').classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        document.getElementById('dropZone').classList.remove('drag-over');
        
        const files = Array.from(e.dataTransfer.files).filter(file => 
            file.name.toLowerCase().endsWith('.apk')
        );
        
        this.addFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
    }

    addFiles(newFiles) {
        newFiles.forEach(file => {
            if (file.size > 50 * 1024 * 1024) { // 50MB limit
                this.showNotification('File too large: ' + file.name, 'warning');
                return;
            }
            
            if (!this.files.find(f => f.name === file.name)) {
                this.files.push({
                    file: file,
                    id: this.generateId(),
                    status: 'queued',
                    threats: [],
                    scanTime: null
                });
            }
        });

        this.updateFileList();
        this.updateScanButton();
    }

    updateFileList() {
        const fileListContainer = document.getElementById('fileList');
        const container = fileListContainer.querySelector('.space-y-2') || fileListContainer;
        
        if (this.files.length > 0) {
            fileListContainer.classList.remove('hidden');
            
            // Clear existing file items (keep header)
            const fileItems = container.querySelectorAll('.file-item');
            fileItems.forEach(item => item.remove());
            
            this.files.forEach(fileObj => {
                const fileItem = this.createFileItem(fileObj);
                container.appendChild(fileItem);
            });
        } else {
            fileListContainer.classList.add('hidden');
        }
    }

    createFileItem(fileObj) {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <i class="fas fa-android text-cyber-green"></i>
                    <div>
                        <div class="text-cyber-green font-semibold">${fileObj.file.name}</div>
                        <div class="text-green-300/70 text-xs">
                            ${this.formatFileSize(fileObj.file.size)} • ${fileObj.status.toUpperCase()}
                        </div>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <div class="status-indicator status-${this.getStatusClass(fileObj.status)}">
                        <div class="w-2 h-2 bg-current rounded-full animate-pulse"></div>
                        <span>${fileObj.status.toUpperCase()}</span>
                    </div>
                    <button onclick="scanner.removeFile('${fileObj.id}')" 
                            class="text-red-400 hover:text-red-300 transition-colors">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        return div;
    }

    removeFile(fileId) {
        this.files = this.files.filter(f => f.id !== fileId);
        this.updateFileList();
        this.updateScanButton();
    }

    getStatusClass(status) {
        const statusMap = {
            'queued': 'online',
            'scanning': 'scanning',
            'completed': 'online',
            'error': 'offline'
        };
        return statusMap[status] || 'offline';
    }

    formatFileSize(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Bytes';
        const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    updateScanButton() {
        const scanButton = document.getElementById('scanButton');
        scanButton.disabled = this.files.length === 0 || this.scanInProgress;
        
        if (this.scanInProgress) {
            scanButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>SCANNING...';
        } else {
            scanButton.innerHTML = '<i class="fas fa-search mr-2"></i>INITIATE_SCAN';
        }
    }

    updateCheckbox(e) {
        const checkbox = e.target;
        const customCheckbox = checkbox.nextElementSibling;
        // Visual feedback is handled by CSS
    }

    async startScan() {
        if (this.scanInProgress || this.files.length === 0) return;
        
        this.scanInProgress = true;
        this.updateScanButton();
        
        // Show scanning section
        document.getElementById('scanningSection').classList.remove('hidden');
        
        // Hide results initially
        document.getElementById('resultsSection').classList.add('hidden');
        
        try {
            await this.performScan();
        } catch (error) {
            console.error('Scan error:', error);
            this.showNotification('Scan failed: ' + error.message, 'error');
        } finally {
            this.scanInProgress = false;
            this.updateScanButton();
        }
    }

    async performScan() {
        const totalFiles = this.files.length;
        const scanSteps = [
            'Initializing scan engine...',
            'Loading YARA rules database...',
            'Extracting APK contents...',
            'Analyzing manifest permissions...',
            'Scanning for malicious patterns...',
            'Checking certificate validity...',
            'Running behavioral analysis...',
            'Generating threat report...',
            'Finalizing results...'
        ];
        
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        const progressPercent = document.getElementById('progressPercent');
        const scanStepsContainer = document.getElementById('scanSteps');
        
        let progress = 0;
        
        // Clear previous steps
        scanStepsContainer.innerHTML = '';
        
        // Add initial steps to UI
        scanSteps.forEach((step, index) => {
            const stepDiv = document.createElement('div');
            stepDiv.className = 'scan-step';
            stepDiv.innerHTML = `
                <i class="fas fa-clock mr-2"></i>
                ${step}
            `;
            scanStepsContainer.appendChild(stepDiv);
        });
        
        for (let fileIndex = 0; fileIndex < totalFiles; fileIndex++) {
            const fileObj = this.files[fileIndex];
            fileObj.status = 'scanning';
            this.updateFileList();
            
            try {
                // Upload and analyze file with real backend
                const analysisResult = await this.uploadAndAnalyze(fileObj, scanSteps, progressBar, progressText, progressPercent, scanStepsContainer, fileIndex, totalFiles);
                
                // Store real results
                fileObj.threats = analysisResult.yara_threats || [];
                fileObj.scanTime = new Date().toLocaleTimeString();
                fileObj.status = 'completed';
                
                this.scanResults[fileObj.id] = {
                    fileName: fileObj.file.name,
                    fileSize: fileObj.file.size,
                    threats: analysisResult.detected_threats || [],
                    yara_threats: analysisResult.yara_threats || [],
                    riskScore: analysisResult.risk_score || 0,
                    analysis: analysisResult.analysis,
                    scanDuration: Date.now() - fileObj.startTime,
                    permissions: analysisResult.analysis?.permissions || {},
                    certificates: analysisResult.analysis?.certificates || [],
                    components: analysisResult.analysis?.components || {},
                    basic_info: analysisResult.analysis?.basic_info || {}
                };
                
                this.updateFileList();
                
            } catch (error) {
                console.error('Scan error:', error);
                fileObj.status = 'error';
                fileObj.error = error.message;
                this.updateFileList();
                this.showNotification(`Scan failed for ${fileObj.file.name}: ${error.message}`, 'error');
            }
        }
        
        progressText.textContent = 'Scan completed successfully';
        this.updateStats();
        this.displayResults();
    }

    async uploadAndAnalyze(fileObj, scanSteps, progressBar, progressText, progressPercent, scanStepsContainer, fileIndex, totalFiles) {
        fileObj.startTime = Date.now();
        
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('file', fileObj.file);
        
        // Animate through scan steps
        for (let step = 0; step < scanSteps.length; step++) {
            // Update UI
            const progress = ((fileIndex * scanSteps.length + step + 1) / (totalFiles * scanSteps.length)) * 100;
            progressBar.style.width = progress + '%';
            progressPercent.textContent = Math.round(progress) + '%';
            progressText.textContent = `Scanning ${fileObj.file.name}: ${scanSteps[step]}`;
            
            // Update step visual state
            const stepElements = scanStepsContainer.querySelectorAll('.scan-step');
            if (stepElements[step]) {
                // Reset previous steps to completed state
                stepElements.forEach((el, i) => {
                    if (i < step) {
                        el.classList.remove('active');
                        el.classList.add('completed');
                        el.innerHTML = `
                            <i class="fas fa-check mr-2"></i>
                            ${scanSteps[i]}
                        `;
                    } else if (i === step) {
                        el.classList.add('active');
                        el.innerHTML = `
                            <i class="fas fa-cog fa-spin mr-2"></i>
                            ${scanSteps[i]}
                        `;
                    }
                });
            }
            
            // Simulate processing time for visual effect
            await this.delay(Math.random() * 300 + 200);
        }
        
        try {
            // Upload file and get analysis results
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}`);
            }
            
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Analysis failed');
            }
            
            // Mark all steps as completed
            const stepElements = scanStepsContainer.querySelectorAll('.scan-step');
            stepElements.forEach((el, i) => {
                el.classList.remove('active');
                el.classList.add('completed');
                el.innerHTML = `
                    <i class="fas fa-check mr-2"></i>
                    ${scanSteps[i]}
                `;
            });
            
            return result;
            
        } catch (error) {
            console.error('Upload/analysis error:', error);
            
            // Mark current step as failed
            const stepElements = scanStepsContainer.querySelectorAll('.scan-step');
            const activeStep = Array.from(stepElements).find(el => el.classList.contains('active'));
            if (activeStep) {
                activeStep.classList.remove('active');
                activeStep.classList.add('error');
                activeStep.innerHTML = `
                    <i class="fas fa-exclamation-triangle mr-2 text-red-400"></i>
                    Analysis failed: ${error.message}
                `;
            }
            
            throw error;
        }
    }

    generateScanResults(fileObj) {
        const threats = [];
        const riskLevel = Math.random();
        
        // Generate realistic threats based on risk level
        if (riskLevel > 0.7) {
            const numThreats = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < numThreats; i++) {
                const threat = this.threatPatterns[Math.floor(Math.random() * this.threatPatterns.length)];
                threats.push({
                    name: threat,
                    severity: this.getThreatSeverity(),
                    description: this.getThreatDescription(threat),
                    confidence: Math.floor(Math.random() * 30) + 70
                });
            }
        }
        
        return {
            fileName: fileObj.file.name,
            fileSize: fileObj.file.size,
            threats: threats,
            riskScore: Math.floor(riskLevel * 100),
            scanDuration: Math.floor(Math.random() * 5000) + 1000,
            permissions: this.generatePermissions(),
            certificates: this.generateCertificateInfo()
        };
    }

    getThreatSeverity() {
        const severities = ['low', 'medium', 'high', 'critical'];
        const weights = [0.4, 0.3, 0.2, 0.1];
        const random = Math.random();
        let cumulative = 0;
        
        for (let i = 0; i < weights.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                return severities[i];
            }
        }
        return 'low';
    }

    getThreatDescription(threatName) {
        const descriptions = {
            'Trojan.AndroidOS.FakeApp': 'Malicious application disguised as legitimate software',
            'Adware.Android.Generic': 'Unwanted advertising software that displays intrusive ads',
            'Spyware.Android.Monitor': 'Software that secretly monitors user activities and data',
            'Backdoor.Android.Remote': 'Provides unauthorized remote access to device',
            'Rootkit.Android.Stealth': 'Hides malicious activities from detection systems',
            'Ransomware.Android.Crypto': 'Encrypts user data and demands ransom payment',
            'Banking.Trojan.Android': 'Steals banking credentials and financial information'
        };
        return descriptions[threatName] || 'Potentially malicious activity detected';
    }

    generatePermissions() {
        const allPermissions = [
            'READ_EXTERNAL_STORAGE',
            'WRITE_EXTERNAL_STORAGE',
            'CAMERA',
            'RECORD_AUDIO',
            'ACCESS_FINE_LOCATION',
            'ACCESS_COARSE_LOCATION',
            'READ_CONTACTS',
            'WRITE_CONTACTS',
            'READ_SMS',
            'SEND_SMS',
            'CALL_PHONE',
            'READ_PHONE_STATE',
            'INTERNET',
            'WAKE_LOCK',
            'VIBRATE'
        ];
        
        const numPermissions = Math.floor(Math.random() * 8) + 3;
        return allPermissions.slice(0, numPermissions);
    }

    generateCertificateInfo() {
        const isValid = Math.random() > 0.2;
        return {
            valid: isValid,
            issuer: isValid ? 'Google Play Store' : 'Unknown/Self-signed',
            signedDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toLocaleDateString()
        };
    }

    displayResults() {
        const resultsSection = document.getElementById('resultsSection');
        const resultsContent = document.getElementById('resultsContent');
        
        resultsSection.classList.remove('hidden');
        resultsContent.innerHTML = '';
        
        this.files.forEach(fileObj => {
            const result = this.scanResults[fileObj.id];
            if (result) {
                const resultElement = this.createResultElement(result);
                resultsContent.appendChild(resultElement);
            }
        });
    }

    createResultElement(result) {
        const div = document.createElement('div');
        div.className = 'result-item mb-4';
        
        const threats = result.threats || [];
        const threatLevel = threats.length > 0 ? 
            threats.reduce((max, threat) => 
                this.getSeverityWeight(threat.severity || 'low') > this.getSeverityWeight(max) ? (threat.severity || 'low') : max
            , 'low') : 'low';
        
        // Handle permissions data structure
        const permissions = result.permissions || {};
        const allPermissions = [
            ...(permissions.high_risk || []),
            ...(permissions.medium_risk || []),
            ...(permissions.low_risk || [])
        ];
        const permissionCount = allPermissions.length;
        
        // Handle certificate data
        const certificates = result.certificates || [];
        const certificateValid = certificates.length > 0 ? certificates[0].is_valid : false;
        
        // Handle basic info
        const basicInfo = result.basic_info || {};
        const appName = basicInfo.app_name || result.fileName || 'Unknown App';
        const packageName = basicInfo.package_name || 'Unknown Package';
        
        div.innerHTML = `
            <div class="flex items-center justify-between mb-3">
                <div>
                    <h4 class="text-lg font-semibold text-cyber-green">${appName}</h4>
                    <p class="text-sm text-green-300/70">${packageName}</p>
                </div>
                <div class="threat-level-${threatLevel} font-bold">
                    ${threatLevel.toUpperCase()} RISK
                </div>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div class="text-center p-2 border border-cyber-green/20 rounded">
                    <div class="text-xl font-bold text-cyber-green">${result.riskScore || 0}</div>
                    <div class="text-xs text-green-300/70">Risk Score</div>
                </div>
                <div class="text-center p-2 border border-cyber-green/20 rounded">
                    <div class="text-xl font-bold text-${threats.length > 0 ? 'red-400' : 'cyber-green'}">${threats.length}</div>
                    <div class="text-xs text-green-300/70">Threats</div>
                </div>
                <div class="text-center p-2 border border-cyber-green/20 rounded">
                    <div class="text-xl font-bold text-cyber-green">${permissionCount}</div>
                    <div class="text-xs text-green-300/70">Permissions</div>
                </div>
                <div class="text-center p-2 border border-cyber-green/20 rounded">
                    <div class="text-xl font-bold text-${certificateValid ? 'cyber-green' : 'red-400'}">
                        ${certificateValid ? 'VALID' : 'INVALID'}
                    </div>
                    <div class="text-xs text-green-300/70">Certificate</div>
                </div>
            </div>
            
            ${threats.length > 0 ? `
                <div class="border border-red-400/30 rounded-lg p-4 mb-3 bg-red-400/5">
                    <h5 class="text-red-400 font-semibold mb-2 flex items-center">
                        <i class="fas fa-exclamation-triangle mr-2"></i>
                        Detected Threats
                    </h5>
                    ${threats.map(threat => `
                        <div class="mb-2 pb-2 border-b border-red-400/20 last:border-b-0">
                            <div class="flex items-center justify-between">
                                <span class="font-semibold threat-level-${threat.severity || 'medium'}">${threat.type || threat.rule_name || threat.name || 'Threat'}</span>
                                <span class="text-sm px-2 py-1 rounded text-xs ${
                                    threat.severity === 'critical' ? 'bg-red-600/30 text-red-300 border border-red-500/50' :
                                    threat.severity === 'high' ? 'bg-red-500/30 text-red-300 border border-red-400/50' :
                                    threat.severity === 'medium' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-400/50' :
                                    'bg-green-500/30 text-green-300 border border-green-400/50'
                                }">${(threat.severity || 'medium').toUpperCase()}</span>
                            </div>
                            <p class="text-sm text-green-300/70 mt-1">${threat.description || 'Malicious pattern detected'}</p>
                            ${threat.indicators && threat.indicators.length > 0 ? `
                                <div class="text-xs text-green-300/50 mt-1">
                                    <strong>Indicators:</strong> ${threat.indicators.join(', ')}
                                </div>
                            ` : ''}
                            ${threat.strings && threat.strings.length > 0 ? `
                                <div class="text-xs text-green-300/50 mt-1">
                                    <strong>Matched strings:</strong> ${threat.strings.map(s => s.identifier).join(', ')}
                                </div>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : `
                <div class="border border-cyber-green/30 rounded-lg p-4 mb-3 bg-cyber-green/5">
                    <div class="flex items-center text-cyber-green">
                        <i class="fas fa-shield-check mr-2"></i>
                        <span class="font-semibold">No threats detected</span>
                    </div>
                </div>
            `}
            
            <details class="mt-3">
                <summary class="cursor-pointer text-cyber-green hover:text-cyber-blue transition-colors">
                    <i class="fas fa-info-circle mr-2"></i>Detailed Analysis
                </summary>
                <div class="mt-3 p-3 border border-cyber-green/30 rounded-lg bg-black/30">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <h6 class="text-cyber-green font-semibold mb-2">App Information</h6>
                            <div class="space-y-1 text-sm text-green-300/70">
                                <div>App Name: ${basicInfo.app_name || 'Unknown'}</div>
                                <div>Package: ${basicInfo.package_name || 'Unknown'}</div>
                                <div>Version: ${basicInfo.version_name || 'Unknown'} (${basicInfo.version_code || 'N/A'})</div>
                                <div>Target SDK: ${basicInfo.target_sdk || 'Unknown'}</div>
                                <div>File Size: ${this.formatFileSize(basicInfo.file_size || 0)}</div>
                            </div>
                        </div>
                        <div>
                            <h6 class="text-cyber-green font-semibold mb-2">Security Info</h6>
                            <div class="space-y-1 text-sm text-green-300/70">
                                ${certificates.length > 0 ? `
                                    <div>Issuer: ${certificates[0].issuer.split(',')[0] || 'Unknown'}</div>
                                    <div>Valid Until: ${new Date(certificates[0].not_valid_after).toLocaleDateString()}</div>
                                    <div>SHA1: ${certificates[0].fingerprint_sha1?.substring(0, 20)}...</div>
                                    <div>Status: <span class="text-${certificates[0].is_valid ? 'cyber-green' : 'red-400'}">${certificates[0].is_valid ? 'Valid' : 'Expired'}</span></div>
                                ` : '<div>No certificate information available</div>'}
                            </div>
                        </div>
                    </div>
                    
                    ${permissionCount > 0 ? `
                        <div class="mt-4">
                            <h6 class="text-cyber-green font-semibold mb-2">Permissions Analysis</h6>
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                ${permissions.high_risk?.length > 0 ? `
                                    <div>
                                        <h7 class="text-red-400 font-semibold text-sm">High Risk (${permissions.high_risk.length})</h7>
                                        <div class="space-y-1">
                                            ${permissions.high_risk.slice(0, 5).map(perm => `
                                                <div class="text-xs text-red-300/80 flex items-start">
                                                    <i class="fas fa-exclamation-triangle text-xs mr-2 mt-0.5"></i>
                                                    <div>
                                                        <div class="font-mono">${perm.name.replace('android.permission.', '')}</div>
                                                        <div class="text-red-300/60">${perm.description}</div>
                                                    </div>
                                                </div>
                                            `).join('')}
                                            ${permissions.high_risk.length > 5 ? `<div class="text-xs text-red-300/60">...and ${permissions.high_risk.length - 5} more</div>` : ''}
                                        </div>
                                    </div>
                                ` : ''}
                                
                                ${permissions.medium_risk?.length > 0 ? `
                                    <div>
                                        <h7 class="text-yellow-400 font-semibold text-sm">Medium Risk (${permissions.medium_risk.length})</h7>
                                        <div class="space-y-1">
                                            ${permissions.medium_risk.slice(0, 5).map(perm => `
                                                <div class="text-xs text-yellow-300/80 flex items-start">
                                                    <i class="fas fa-exclamation-circle text-xs mr-2 mt-0.5"></i>
                                                    <div class="font-mono">${perm.name.replace('android.permission.', '')}</div>
                                                </div>
                                            `).join('')}
                                            ${permissions.medium_risk.length > 5 ? `<div class="text-xs text-yellow-300/60">...and ${permissions.medium_risk.length - 5} more</div>` : ''}
                                        </div>
                                    </div>
                                ` : ''}
                                
                                ${permissions.low_risk?.length > 0 ? `
                                    <div>
                                        <h7 class="text-cyber-green font-semibold text-sm">Standard (${permissions.low_risk.length})</h7>
                                        <div class="space-y-1">
                                            ${permissions.low_risk.slice(0, 5).map(perm => `
                                                <div class="text-xs text-green-300/80 flex items-center">
                                                    <i class="fas fa-dot-circle text-xs mr-2"></i>
                                                    <div class="font-mono">${perm.name.replace('android.permission.', '')}</div>
                                                </div>
                                            `).join('')}
                                            ${permissions.low_risk.length > 5 ? `<div class="text-xs text-green-300/60">...and ${permissions.low_risk.length - 5} more</div>` : ''}
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${result.components?.activities?.length > 0 ? `
                        <div class="mt-4">
                            <h6 class="text-cyber-green font-semibold mb-2">App Components</h6>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                <div class="text-center p-2 border border-cyber-green/20 rounded">
                                    <div class="text-lg font-bold text-cyber-green">${result.components.activities.length}</div>
                                    <div class="text-green-300/70">Activities</div>
                                </div>
                                <div class="text-center p-2 border border-cyber-green/20 rounded">
                                    <div class="text-lg font-bold text-cyber-green">${(result.components.services || []).length}</div>
                                    <div class="text-green-300/70">Services</div>
                                </div>
                                <div class="text-center p-2 border border-cyber-green/20 rounded">
                                    <div class="text-lg font-bold text-cyber-green">${(result.components.receivers || []).length}</div>
                                    <div class="text-green-300/70">Receivers</div>
                                </div>
                                <div class="text-center p-2 border border-cyber-green/20 rounded">
                                    <div class="text-lg font-bold text-cyber-green">${(result.components.providers || []).length}</div>
                                    <div class="text-green-300/70">Providers</div>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </details>
        `;
        
        return div;
    }

    getSeverityWeight(severity) {
        const weights = { 'low': 1, 'medium': 2, 'high': 3, 'critical': 4 };
        return weights[severity] || 0;
    }

    updateStats() {
        const filesScanned = this.files.length;
        const threatsFound = Object.values(this.scanResults).reduce((total, result) => 
            total + result.threats.length, 0
        );
        
        document.getElementById('filesScanned').textContent = filesScanned;
        document.getElementById('threatsFound').textContent = threatsFound;
        document.getElementById('threatCount').textContent = threatsFound;
        
        // Animate numbers
        this.animateCounter('filesScanned', filesScanned);
        this.animateCounter('threatsFound', threatsFound);
    }

    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        const duration = 1000;
        const startValue = 0;
        const startTime = Date.now();
        
        const updateCounter = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };
        
        requestAnimationFrame(updateCounter);
    }

    startMatrixRain() {
        const matrixBg = document.getElementById('matrix-bg');
        const characters = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const span = document.createElement('span');
                span.style.position = 'absolute';
                span.style.left = Math.random() * 100 + '%';
                span.style.animationDelay = Math.random() * 20 + 's';
                span.style.fontSize = Math.random() * 10 + 10 + 'px';
                span.style.color = '#00ff41';
                span.style.opacity = Math.random() * 0.7 + 0.3;
                span.textContent = characters[Math.floor(Math.random() * characters.length)];
                span.className = 'animate-matrix';
                
                matrixBg.appendChild(span);
                
                // Remove after animation
                setTimeout(() => {
                    if (span.parentNode) span.parentNode.removeChild(span);
                }, 20000);
            }, Math.random() * 5000);
        }
    }

    initializeAnimations() {
        // Add entrance animations to elements
        const animateOnLoad = document.querySelectorAll('[data-animate="fadeIn"]');
        animateOnLoad.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            setTimeout(() => {
                element.style.transition = 'all 0.6s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg border backdrop-blur-sm transition-all duration-300 ${
            type === 'error' ? 'bg-red-400/20 border-red-400 text-red-300' :
            type === 'warning' ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300' :
            'bg-cyber-green/20 border-cyber-green text-cyber-green'
        }`;
        
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 opacity-70 hover:opacity-100">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the scanner when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.scanner = new MalwareScanner();
});

// Add some global utility functions
window.formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + U for upload
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
        e.preventDefault();
        document.getElementById('fileInput').click();
    }
    
    // Ctrl/Cmd + Enter for scan
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (window.scanner && !window.scanner.scanInProgress) {
            window.scanner.startScan();
        }
    }
    
    // Escape to clear files
    if (e.key === 'Escape' && !window.scanner?.scanInProgress) {
        if (window.scanner) {
            window.scanner.files = [];
            window.scanner.updateFileList();
            window.scanner.updateScanButton();
        }
    }
});
