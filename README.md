# Bonnetje PWA - Progressive Web App

Een moderne Progressive Web App voor digitaal kassabon beheer met Pro template import functionaliteit.

## 🚀 Features

### Core Functionaliteit
- ✅ **Responsive Design** - Werkt op alle apparaten
- ✅ **Offline Support** - Volledig functioneel zonder internet
- ✅ **Installeerbaar** - Kan geïnstalleerd worden als native app
- ✅ **Fast Loading** - Service Worker caching voor snelle laadtijden
- ✅ **Touch Friendly** - Geoptimaliseerd voor mobiel gebruik

### Pro Template Import
- 📥 **JSON Import** - Importeer Pro templates via JSON bestanden
- 🔒 **Pro Verificatie** - Controleert Pro status voor template toegang
- ✨ **Template Validatie** - Valideert template structuur bij import
- 🎨 **Visual Templates** - Ondersteunt iconen en beschrijvingen

### Data Management
- 💾 **Local Storage** - Alle data wordt lokaal opgeslagen
- 📤 **Export/Import** - Backup en herstel functionaliteit
- 🔄 **Background Sync** - Synchroniseert data wanneer online

## 📁 Bestand Structuur

```
pwa/
├── index.html          # Hoofd HTML bestand
├── manifest.json       # PWA manifest
├── styles.css         # Styling
├── app.js            # Hoofd applicatie logic
├── pwa.js            # PWA functionaliteit
├── sw.js             # Service Worker
├── icons/            # App iconen (nog toe te voegen)
└── README.md         # Deze documentatie
```

## 🛠 Setup & Deployment

### 1. Iconen Toevoegen

Maak een `icons/` folder en voeg deze iconen toe:
- `icon-72x72.png`
- `icon-96x96.png`
- `icon-128x128.png`
- `icon-144x144.png`
- `icon-152x152.png`
- `icon-192x192.png`
- `icon-384x384.png`
- `icon-512x512.png`
- `favicon-16x16.png`
- `favicon-32x32.png`
- `apple-touch-icon.png`

### 2. HTTPS Vereist

PWA's vereisen HTTPS voor volledige functionaliteit:
- Service Workers
- Push notifications
- Install prompts

### 3. Deployment Opties

**Statische Hosting (Aanbevolen):**
- Netlify
- Vercel
- GitHub Pages
- Firebase Hosting

**Traditionele Hosting:**
Upload alle bestanden naar je webserver root.

### 4. Manifest Aanpassen

Pas `manifest.json` aan voor jouw app:
```json
{
  "name": "Jouw App Naam",
  "short_name": "App",
  "start_url": "/jouw-pad/",
  "theme_color": "#jouw-kleur"
}
```

## 🎨 Pro Template Import

### Template JSON Formaat

Pro templates moeten dit JSON formaat volgen:

```json
[
  {
    "id": "premium_grocery",
    "name": "Premium Boodschappen",
    "description": "Geavanceerd template voor boodschappen met categorieën",
    "icon": "🛒",
    "category": "shopping",
    "fields": [
      {
        "name": "store",
        "type": "text",
        "label": "Winkel",
        "required": true
      },
      {
        "name": "amount",
        "type": "number",
        "label": "Bedrag",
        "required": true
      }
    ],
    "styling": {
      "backgroundColor": "#e8f5e8",
      "textColor": "#2d5a2d",
      "accentColor": "#4CAF50"
    }
  }
]
```

### Import Proces

1. Gebruiker klikt "Import Pro Templates"
2. Selecteert JSON bestand
3. App valideert Pro status
4. Templates worden geïmporteerd en opgeslagen
5. Pro templates sectie wordt getoond

### Pro Status Verificatie

```javascript
// Controleer Pro status
if (!this.isPro) {
    // Toon upgrade prompt
    this.upgradeToPro();
    return;
}
```

## 🔧 Aanpassingen

### Kleuren Wijzigen

In `styles.css`, zoek naar:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Pro Upgrade Link

In `app.js`, wijzig:
```javascript
upgradeToPro() {
    window.open('https://jouw-payment-link.com', '_blank');
}
```

### Template Validatie

Pas `validateTemplate()` functie aan voor jouw template structuur:
```javascript
validateTemplate(template) {
    return template && 
           typeof template.id === 'string' &&
           typeof template.name === 'string' &&
           // Voeg meer validatie toe
}
```

## 📱 PWA Installatie

### Desktop
1. Bezoek de website
2. Klik op install icoon in adresbalk
3. Of gebruik "App Installeren" knop

### Mobile
1. Bezoek website in browser
2. Tap "Toevoegen aan startscherm"
3. App verschijnt als native app

## 🔍 Testing

### Lokaal Testen
```bash
# Gebruik een lokale server
python -m http.server 8000
# Of
npx serve .
```

### PWA Checklist
- [ ] HTTPS enabled
- [ ] Manifest.json geldig
- [ ] Service Worker geregistreerd
- [ ] Iconen beschikbaar
- [ ] Offline functionaliteit werkt
- [ ] Install prompt verschijnt

### Browser DevTools
1. Open DevTools
2. Ga naar "Application" tab
3. Check "Manifest" en "Service Workers"
4. Test offline mode

## 🚀 Performance

### Optimalisaties
- Service Worker caching
- Lazy loading van content
- Minimale JavaScript bundles
- Geoptimaliseerde afbeeldingen

### Lighthouse Score
Streef naar:
- Performance: 90+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+
- PWA: 100

## 🔒 Security

### Best Practices
- HTTPS verplicht
- Content Security Policy
- Secure headers
- Input validatie

### Data Privacy
- Alle data lokaal opgeslagen
- Geen tracking zonder toestemming
- GDPR compliant

## 🆘 Troubleshooting

### Service Worker Issues
```javascript
// Force update service worker
navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(registration => registration.unregister());
});
```

### Cache Problems
```javascript
// Clear all caches
caches.keys().then(names => {
    names.forEach(name => caches.delete(name));
});
```

### Template Import Fails
1. Check JSON syntax
2. Verify Pro status
3. Check browser console for errors
4. Validate template structure

## 📈 Analytics

### Tracking Events
```javascript
// Track template imports
gtag('event', 'template_import', {
    'event_category': 'pro_features',
    'event_label': 'json_import'
});
```

### PWA Metrics
- Install rate
- Offline usage
- Template import success rate
- User engagement

## 🔄 Updates

### Versioning
Update `CACHE_NAME` in `sw.js` voor nieuwe versies:
```javascript
const CACHE_NAME = 'bonnetje-v1.1.0';
```

### Auto-Update Flow
1. Nieuwe versie gedetecteerd
2. Update notificatie getoond
3. Gebruiker kan updaten
4. Service Worker wordt vervangen

## 📞 Support

Voor technische vragen:
1. Check browser console voor errors
2. Test in incognito mode
3. Verify HTTPS setup
4. Check service worker status

