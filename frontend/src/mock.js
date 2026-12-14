// Prototype-only: in-memory backend used when VITE_API_URL=mock,
// so the layout can be seen without the Spring server.
const day = 864e5;
const iso = (daysAgo) => new Date(Date.now() - daysAgo * day).toISOString();

const posts = [
    {title: 'Sobre o nome Saga', days: 1, content: 'Saga vem da mitologia nórdica: a deusa que guarda as histórias.\n\n> Quem conta um conto aumenta um ponto.\n\nEste é o primeiro texto do blog.'},
    {title: 'Poema do inverno', days: 6, content: 'O gelo cobre a janela\n\ne a página continua em branco.'},
    {title: 'Notas sobre escrever todo dia', days: 20, content: 'Um parágrafo por dia já é um livro por ano.'},
    {title: 'Runas, teclados e outros alfabetos', days: 41, content: 'Um texto de exemplo com `código` e uma lista:\n\n- ᚠ fehu\n- ᚢ uruz\n- ᚦ thurisaz'},
    {title: 'Um ano de rascunhos', days: 75, content: 'Rascunhos que nunca viraram post.'},
].map((p, i) => ({
    id: `p${i + 1}`, author: 'anthon', title: p.title, content: p.content, publishedAt: iso(p.days),
    excerpt: p.content.split('\n')[0].replace(/^> /, ''),
}));

const comments = {p1: [{id: 'c1', author: 'Visitante', content: 'Que bom ver um blog com contador de visitas!', publishedAt: iso(0)}]};

const page = (all, p, size) => {
    const content = all.slice(p * size, p * size + size);
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    return {content, number: p, totalPages, totalElements: all.length, first: p === 0, last: p >= totalPages - 1};
};

export function mockRequest(path, {method = 'GET', body} = {}) {
    const [route, qs] = path.split('?');
    const q = new URLSearchParams(qs);
    const p = Number(q.get('page') || 0), size = Number(q.get('size') || 10);
    let m;
    if (route === '/auth/login') {
        // fake ROLE_ADMIN token, valid for a day
        const payload = btoa(JSON.stringify({sub: body.username, role: 'ROLE_ADMIN', exp: Date.now() / 1000 + 86400}));
        return Promise.resolve({token: `x.${payload}.x`});
    }
    if (route === '/posts' && method === 'GET')
        return Promise.resolve(page(posts.map((x) => ({...x, commentaryCount: (comments[x.id] || []).length})), p, size));
    if ((m = route.match(/^\/posts\/([^/]+)\/commentaries$/))) {
        const list = (comments[m[1]] ||= []);
        if (method === 'POST') {
            list.unshift({id: crypto.randomUUID(), ...body, publishedAt: new Date().toISOString()});
            return Promise.resolve(list[0]);
        }
        return Promise.resolve(page(list, p, size));
    }
    if ((m = route.match(/^\/posts\/([^/]+)$/)) && method === 'GET') {
        const post = posts.find((x) => x.id === m[1]);
        return post ? Promise.resolve(post) : Promise.reject(Object.assign(new Error('Post não encontrado.'), {status: 404}));
    }
    return Promise.reject(Object.assign(new Error('Indisponível no modo protótipo.'), {status: 400}));
}
