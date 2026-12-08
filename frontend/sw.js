// v5: cache only static assets. Private API responses are never cached.
const CACHE_NAME = 'quizboard-cache-v9.1.2';
const APP_SHELL = ['/notifications.js?v=1.0','/notifications.css?v=1.0','/loader.js?v=1.1','/config.js?v=5.2','/index.html','/admin/index.html','/admin/results.html','/admin/students.html','/admin/attendance.html',
    '/clean-select.js?v=1.0','/clean-select.css?v=1.0',
    '/password-toggle.js?v=1.0','/password-toggle.css?v=1.0',
    '/admin/teacher-routing.js?v=1.2','/admin/teacher-shell.js?v=1.5',
    '/admin/admin.js?v=7.27','/admin/report-utils.js?v=7.8','/admin/results.js?v=7.14','/admin/students.js?v=6.3','/admin/attendance.js?v=1.0',
    '/admin/student-report.js?v=1.11','/admin/student-report.css?v=1.7',
    '/admin/bulk-import.js?v=1.5','/admin/bulk-import.css?v=1.1',
    '/admin/assignments.css?v=4',
    '/admin/attendance.css?v=3',
    '/admin/dashboard.css?v=1',
    '/student/quiz.html','/student/quiz.js?v=8.20','/student/quiz-session.css?v=1.5','/student/student-login.css?v=1.2','/student/student-dashboard.css?v=1','/assets/dar-e-arqam.png','/style.css?v=8.11',
    '/reports/index.html','/reports/reports.js?v=1.11','/reports/reports.css?v=1.7',
    '/favicon.ico?v=1','/favicon.svg?v=1',
    '/manifest-admin.json','/manifest-quiz.json']
    .map(path => new URL(path.slice(1), self.registration.scope).href);
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('quizboard-cache-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
    if (!url.href.startsWith(self.registration.scope)) return;
    if (!APP_SHELL.includes(url.href) && event.request.mode !== 'navigate') return;
    // Network first prevents a cached old page from retaining the retired anonymous flow.
    event.respondWith(fetch(event.request).then(response => {
        if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy))); }
        return response;
    }).catch(async () => {
        const cached = await caches.match(event.request);
        if (cached || event.request.mode !== 'navigate') return cached;
        const route = url.pathname.slice(new URL(self.registration.scope).pathname.length).replace(/\/$/, '');
        const aliases = { dashboard: 'index.html', addquestions: 'index.html', editquestions: 'index.html',
            managequestions: 'index.html', assignments: 'index.html', students: 'students.html', attendance: 'attendance.html', reports: 'results.html' };
        return Object.hasOwn(aliases, route) ? caches.match(new URL(`admin/${aliases[route]}`, self.registration.scope).href) : undefined;
    }));
});
