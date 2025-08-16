// Bonnetje PWA - Main Application Logic

class BonnetjeApp {
    constructor() {
        this.receipts = JSON.parse(localStorage.getItem('bonnetje_receipts') || '[]');
        this.templates = JSON.parse(localStorage.getItem('bonnetje_templates') || '[]');
        this.proTemplates = JSON.parse(localStorage.getItem('bonnetje_pro_templates') || '[]');
        this.isPro = localStorage.getItem('bonnetje_pro') === 'true';
        this.currentSection = 'home';
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateProStatus();
        this.updateStats();
        this.renderTemplates();
        this.renderReceipts();
        
        // Handle URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const action = urlParams.get('action');
        if (action === 'add') {
            this.addReceipt();
        } else if (action === 'overview') {
            this.showSection('receipts');
        }
    }
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });
        
        // Menu toggle
        document.getElementById('menuButton').addEventListener('click', () => {
            this.toggleMenu();
        });
        
        // Pro status click
        document.getElementById('proStatus').addEventListener('click', () => {
            if (!this.isPro) {
                this.upgradeToPro();
            }
        });
    }
    
    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
        
        // Update sections
        document.querySelectorAll('.app-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionName).classList.add('active');
        
        this.currentSection = sectionName;
        
        // Update URL without reload
        const url = new URL(window.location);
        url.searchParams.delete('action');
        window.history.replaceState({}, '', url);
    }
    
    toggleMenu() {
        const nav = document.getElementById('appNav');
        nav.style.display = nav.style.display === 'none' ? 'block' : 'none';
    }
    
    updateProStatus() {
        const proStatus = document.getElementById('proStatus');
        const proStatusText = document.getElementById('proStatusText');
        
        if (this.isPro) {
            proStatus.textContent = 'Pro';
            proStatus.classList.add('pro');
            proStatusText.textContent = 'Pro versie actief';
        } else {
            proStatus.textContent = 'Free';
            proStatus.classList.remove('pro');
            proStatusText.textContent = 'Free versie';
        }
        
        // Show/hide pro templates section
        const proSection = document.getElementById('proTemplatesSection');
        if (this.isPro && this.proTemplates.length > 0) {
            proSection.style.display = 'block';
            this.renderProTemplates();
        } else {
            proSection.style.display = 'none';
        }
    }
    
    updateStats() {
        const totalReceipts = this.receipts.length;
        const totalAmount = this.receipts.reduce((sum, receipt) => sum + (receipt.amount || 0), 0);
        const thisMonth = this.receipts.filter(receipt => {
            const receiptDate = new Date(receipt.date);
            const now = new Date();
            return receiptDate.getMonth() === now.getMonth() && 
                   receiptDate.getFullYear() === now.getFullYear();
        }).length;
        
        document.getElementById('totalReceipts').textContent = totalReceipts;
        document.getElementById('totalAmount').textContent = `€${totalAmount.toFixed(2)}`;
        document.getElementById('thisMonth').textContent = thisMonth;
    }
    
    renderTemplates() {
        // Default templates are already in HTML
        // This method can be extended to render custom templates
    }
    
    renderProTemplates() {
        const grid = document.getElementById('proTemplatesGrid');
        grid.innerHTML = '';
        
        this.proTemplates.forEach(template => {
            const card = document.createElement('div');
            card.className = 'template-card';
            card.innerHTML = `
                <div class="template-preview">${template.icon || '⭐'}</div>
                <h3>${template.name}</h3>
                <p>${template.description}</p>
                <button class="template-use-btn" onclick="app.useTemplate('${template.id}')">
                    Gebruiken
                </button>
            `;
            grid.appendChild(card);
        });
    }
    
    renderReceipts() {
        const list = document.getElementById('receiptsList');
        
        if (this.receipts.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <p>Nog geen bonnetjes toegevoegd</p>
                    <button class="action-button primary" onclick="app.addReceipt()">
                        Voeg je eerste bon toe
                    </button>
                </div>
            `;
            return;
        }
        
        list.innerHTML = this.receipts.map(receipt => `
            <div class="receipt-item">
                <div class="receipt-info">
                    <h4>${receipt.store || 'Onbekende winkel'}</h4>
                    <p>${receipt.date}</p>
                    <span class="receipt-amount">€${(receipt.amount || 0).toFixed(2)}</span>
                </div>
                <div class="receipt-actions">
                    <button onclick="app.editReceipt('${receipt.id}')">✏️</button>
                    <button onclick="app.deleteReceipt('${receipt.id}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }
    
    addReceipt() {
        const receipt = {
            id: Date.now().toString(),
            store: prompt('Winkel naam:') || 'Onbekend',
            amount: parseFloat(prompt('Bedrag:') || '0'),
            date: new Date().toLocaleDateString('nl-NL'),
            category: 'Algemeen'
        };
        
        this.receipts.push(receipt);
        this.saveReceipts();
        this.updateStats();
        this.renderReceipts();
        
        // Show success message
        this.showNotification('Bonnetje toegevoegd!', 'success');
    }
    
    editReceipt(id) {
        const receipt = this.receipts.find(r => r.id === id);
        if (!receipt) return;
        
        const newStore = prompt('Winkel naam:', receipt.store);
        const newAmount = prompt('Bedrag:', receipt.amount);
        
        if (newStore !== null) receipt.store = newStore;
        if (newAmount !== null) receipt.amount = parseFloat(newAmount) || 0;
        
        this.saveReceipts();
        this.updateStats();
        this.renderReceipts();
        
        this.showNotification('Bonnetje bijgewerkt!', 'success');
    }
    
    deleteReceipt(id) {
        if (!confirm('Weet je zeker dat je dit bonnetje wilt verwijderen?')) return;
        
        this.receipts = this.receipts.filter(r => r.id !== id);
        this.saveReceipts();
        this.updateStats();
        this.renderReceipts();
        
        this.showNotification('Bonnetje verwijderd!', 'success');
    }
    
    useTemplate(templateId) {
        // This would normally open a form with the template pre-filled
        this.showNotification(`Template "${templateId}" geselecteerd!`, 'info');
        this.addReceipt();
    }
    
    createTemplate() {
        this.showNotification('Template maker komt binnenkort!', 'info');
    }
    
    upgradeToPro() {
        // Redirect to purchase page
        window.open('https://gumroad.com/l/YOUR_PRODUCT_ID', '_blank');
    }
    
    // Pro Template Import Functionality
    showImportDialog() {
        const modal = document.getElementById('importModal');
        modal.classList.add('active');
    }
    
    closeImportDialog() {
        const modal = document.getElementById('importModal');
        modal.classList.remove('active');
        
        // Reset file input
        document.getElementById('templateFileInput').value = '';
    }
    
    handleTemplateImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (file.type !== 'application/json') {
            this.showNotification('Alleen JSON bestanden zijn toegestaan!', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const templates = JSON.parse(e.target.result);
                this.importProTemplates(templates);
            } catch (error) {
                this.showNotification('Ongeldig JSON bestand!', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    importProTemplates(templates) {
        // Validate template structure
        if (!Array.isArray(templates)) {
            this.showNotification('Ongeldig template formaat!', 'error');
            return;
        }
        
        // Check if user has Pro
        if (!this.isPro) {
            const shouldUpgrade = confirm(
                'Pro Templates vereisen een Pro account. Wil je upgraden naar Pro?'
            );
            if (shouldUpgrade) {
                this.upgradeToPro();
            }
            return;
        }
        
        // Import templates
        let importedCount = 0;
        templates.forEach(template => {
            if (this.validateTemplate(template)) {
                // Check if template already exists
                const existingIndex = this.proTemplates.findIndex(t => t.id === template.id);
                if (existingIndex >= 0) {
                    this.proTemplates[existingIndex] = template;
                } else {
                    this.proTemplates.push(template);
                }
                importedCount++;
            }
        });
        
        if (importedCount > 0) {
            this.saveProTemplates();
            this.updateProStatus();
            this.showNotification(`${importedCount} Pro Templates geïmporteerd!`, 'success');
            this.closeImportDialog();
        } else {
            this.showNotification('Geen geldige templates gevonden!', 'error');
        }
    }
    
    validateTemplate(template) {
        return template && 
               typeof template.id === 'string' &&
               typeof template.name === 'string' &&
               typeof template.description === 'string';
    }
    
    // Data Management
    exportData() {
        const data = {
            receipts: this.receipts,
            templates: this.templates,
            proTemplates: this.proTemplates,
            isPro: this.isPro,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bonnetje-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Data geëxporteerd!', 'success');
    }
    
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.restoreData(data);
                } catch (error) {
                    this.showNotification('Ongeldig backup bestand!', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }
    
    restoreData(data) {
        if (confirm('Dit zal al je huidige data overschrijven. Doorgaan?')) {
            this.receipts = data.receipts || [];
            this.templates = data.templates || [];
            this.proTemplates = data.proTemplates || [];
            this.isPro = data.isPro || false;
            
            this.saveAll();
            this.updateProStatus();
            this.updateStats();
            this.renderReceipts();
            
            this.showNotification('Data hersteld!', 'success');
        }
    }
    
    clearData() {
        if (confirm('Dit zal alle data permanent verwijderen. Doorgaan?')) {
            localStorage.clear();
            location.reload();
        }
    }
    
    // Storage Methods
    saveReceipts() {
        localStorage.setItem('bonnetje_receipts', JSON.stringify(this.receipts));
    }
    
    saveTemplates() {
        localStorage.setItem('bonnetje_templates', JSON.stringify(this.templates));
    }
    
    saveProTemplates() {
        localStorage.setItem('bonnetje_pro_templates', JSON.stringify(this.proTemplates));
    }
    
    saveProStatus() {
        localStorage.setItem('bonnetje_pro', this.isPro.toString());
    }
    
    saveAll() {
        this.saveReceipts();
        this.saveTemplates();
        this.saveProTemplates();
        this.saveProStatus();
    }
    
    // Utility Methods
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        // Add notification styles if not already present
        if (!document.querySelector('.notification-styles')) {
            const style = document.createElement('style');
            style.className = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    color: white;
                    z-index: 1001;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    animation: slideIn 0.3s ease;
                }
                .notification.success { background: #4CAF50; }
                .notification.error { background: #f44336; }
                .notification.info { background: #2196F3; }
                .notification button {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 1.2rem;
                    cursor: pointer;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Global functions for HTML onclick handlers
let app;

function showSection(section) {
    app.showSection(section);
}

function addReceipt() {
    app.addReceipt();
}

function useTemplate(templateId) {
    app.useTemplate(templateId);
}

function createTemplate() {
    app.createTemplate();
}

function upgradeToPro() {
    app.upgradeToPro();
}

function showImportDialog() {
    app.showImportDialog();
}

function closeImportDialog() {
    app.closeImportDialog();
}

function handleTemplateImport(event) {
    app.handleTemplateImport(event);
}

function exportData() {
    app.exportData();
}

function importData() {
    app.importData();
}

function clearData() {
    app.clearData();
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app = new BonnetjeApp();
});

// Handle back button
window.addEventListener('popstate', () => {
    // Handle navigation state if needed
});

