const applicationRoutes = new Set([
    '/',
    '/home',
    '/competition',
    '/program',
    '/registration',
    '/results',
    '/login',
    '/admin',
    '/delegate',
    '/contact',
    '/maps',
    '/previous-problems',
    '/rules',
    '/useful-info',
    '/gdpr',
]);

const informationPageRoutes = new Map([
    ['previous-problems', '/previous-problems'],
    ['problems', '/previous-problems'],
    ['rules', '/rules'],
    ['useful-info', '/useful-info'],
    ['usefulinfo', '/useful-info'],
    ['gdpr', '/gdpr'],
]);

export function resolveMenuLink(link) {
    if (!link) return '/home';

    const normalizedLink = link.trim();
    if (!normalizedLink) return '/home';

    const slug = normalizedLink.replace(/^\/+/, '').replace(/\/+$/, '').replace(/^page\//, '');
    if (informationPageRoutes.has(slug)) {
        return informationPageRoutes.get(slug);
    }

    if (applicationRoutes.has(normalizedLink)) {
        return normalizedLink;
    }

    if (normalizedLink.startsWith('/page/') || normalizedLink.startsWith('/post/')) {
        return normalizedLink;
    }

    return slug ? `/page/${slug}` : '/home';
}
