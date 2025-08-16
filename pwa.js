// PWA Service Worker Registration and Management

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New version available
                            showUpdateNotification();
                        }
                    });
                });
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// PWA Install Prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e;
    
    // Show install button
    showInstallButton();
});

function showInstallButton() {
    const installButton = document.createElement('button');
    installButton.className = 'install-button';
    installButton.innerHTML = '📱 App Installeren';
    installButton.onclick = installApp;
    
    // Add to header actions
    const headerActions = document.querySelector('.header-actions');
    headerActions.insertBefore(installButton, headerActions.firstChild);
    
    // Add styles
    if (!document.querySelector('.install-button-styles')) {
        const style = document.createElement('style');
        style.className = 'install-button-styles';
        style.textContent = `
            .install-button {
                background: rgba(255,255,255,0.2);
                color: white;
                border: 1px solid rgba(255,255,255,0.3);
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.8rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .install-button:hover {
                background: rgba(255,255,255,0.3);
            }
        `;
        document.head.appendChild(style);
    }
}

function installApp() {
    if (deferredPrompt) {
        // Show the prompt
        deferredPrompt.prompt();
        
        // Wait for the user to respond to the prompt
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
                // Hide install button
                const installButton = document.querySelector('.install-button');
                if (installButton) {
                    installButton.remove();
                }
            } else {
                console.log('User dismissed the A2HS prompt');
            }
            deferredPrompt = null;
        });
    }
}

// Handle app installed
window.addEventListener('appinstalled', (evt) => {
    console.log('App was installed');
    // Hide install button
    const installButton = document.querySelector('.install-button');
    if (installButton) {
        installButton.remove();
    }
    
    // Show success message
    if (window.app) {
        window.app.showNotification('App succesvol geïnstalleerd!', 'success');
    }
});

// Update notification
function showUpdateNotification() {
    const notification = document.createElement('div');
    notification.className = 'update-notification';
    notification.innerHTML = `
        <div class="update-content">
            <span>🔄 Nieuwe versie beschikbaar!</span>
            <button onclick="updateApp()">Bijwerken</button>
            <button onclick="this.parentElement.parentElement.remove()">Later</button>
        </div>
    `;
    
    // Add styles
    if (!document.querySelector('.update-notification-styles')) {
        const style = document.createElement('style');
        style.className = 'update-notification-styles';
        style.textContent = `
            .update-notification {
                position: fixed;
                bottom: 20px;
                left: 20px;
                right: 20px;
                background: #2196F3;
                color: white;
                padding: 1rem;
                border-radius: 8px;
                z-index: 1001;
                box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            }
            .update-content {
                display: flex;
                align-items: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            .update-content button {
                background: rgba(255,255,255,0.2);
                border: 1px solid rgba(255,255,255,0.3);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 4px;
                cursor: pointer;
                font-size: 0.9rem;
            }
            .update-content button:hover {
                background: rgba(255,255,255,0.3);
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
}

function updateApp() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(registration => {
            if (registration && registration.waiting) {
                registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
            }
        });
    }
}

// Network status handling
window.addEventListener('online', () => {
    if (window.app) {
        window.app.showNotification('Verbinding hersteld!', 'success');
    }
});

window.addEventListener('offline', () => {
    if (window.app) {
        window.app.showNotification('Offline modus actief', 'info');
    }
});

// Background sync for data when online
if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    // Register for background sync
    navigator.serviceWorker.ready.then(registration => {
        return registration.sync.register('background-sync');
    }).catch(err => {
        console.log('Background sync registration failed:', err);
    });
}

// Push notifications setup (for future use)
function initializePushNotifications() {
    if ('Notification' in window && 'serviceWorker' in navigator) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notification permission granted');
                // Setup push subscription
                return navigator.serviceWorker.ready;
            }
        }).then(registration => {
            if (registration) {
                // Subscribe to push notifications
                return registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array('YOUR_VAPID_PUBLIC_KEY') // Replace with actual key
                });
            }
        }).then(subscription => {
            if (subscription) {
                console.log('Push subscription:', subscription);
                // Send subscription to server
            }
        }).catch(err => {
            console.log('Push notification setup failed:', err);
        });
    }
}

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// PWA display mode detection
function getPWADisplayMode() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (document.referrer.startsWith('android-app://')) {
        return 'twa';
    } else if (navigator.standalone || isStandalone) {
        return 'standalone';
    }
    return 'browser';
}

// Add PWA-specific styles based on display mode
document.addEventListener('DOMContentLoaded', () => {
    const displayMode = getPWADisplayMode();
    document.body.classList.add(`display-${displayMode}`);
    
    // Add safe area handling for standalone mode
    if (displayMode === 'standalone') {
        const style = document.createElement('style');
        style.textContent = `
            .app-header {
                padding-top: max(1rem, env(safe-area-inset-top));
            }
            .app-main {
                padding-bottom: max(2rem, env(safe-area-inset-bottom));
            }
        `;
        document.head.appendChild(style);
    }
});

// Share API integration
function shareReceipt(receiptId) {
    if (navigator.share) {
        const receipt = app.receipts.find(r => r.id === receiptId);
        if (receipt) {
            navigator.share({
                title: `Bonnetje - ${receipt.store}`,
                text: `Aankoop bij ${receipt.store} voor €${receipt.amount}`,
                url: window.location.href
            }).catch(err => {
                console.log('Share failed:', err);
            });
        }
    } else {
        // Fallback to clipboard
        const receipt = app.receipts.find(r => r.id === receiptId);
        if (receipt) {
            const text = `Bonnetje - ${receipt.store}: €${receipt.amount} op ${receipt.date}`;
            navigator.clipboard.writeText(text).then(() => {
                app.showNotification('Gekopieerd naar klembord!', 'success');
            });
        }
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N for new receipt
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        if (window.app) {
            window.app.addReceipt();
        }
    }
    
    // Ctrl/Cmd + E for export
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        if (window.app) {
            window.app.exportData();
        }
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
        const modal = document.querySelector('.modal.active');
        if (modal) {
            modal.classList.remove('active');
        }
    }
});

// Initialize push notifications when app loads
document.addEventListener('DOMContentLoaded', () => {
    // Uncomment when ready to implement push notifications
    // initializePushNotifications();
});

