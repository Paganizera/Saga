import {useCallback, useEffect, useState} from 'react';
import {Link, NavLink, Navigate, Route, Routes, useNavigate} from 'react-router-dom';
import {useAuth} from './auth.jsx';
import {api, formatDate} from './api.js';
import {BootScreen, Box, Logo} from './Bios.jsx';
import Home from './pages/Home.jsx';
import PostPage from './pages/PostPage.jsx';
import Login from './pages/Login.jsx';
import PostEditor from './pages/PostEditor.jsx';

function AdminOnly({children}) {
    const {isAdmin} = useAuth();
    return isAdmin ? children : <Navigate to="/login" replace/>;
}

const firstVisit = () => {
    try {
        if (sessionStorage.getItem('booted') || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        sessionStorage.setItem('booted', '1');
    } catch { /* sem storage: mostra o boot */
    }
    return true;
};

function Clock() {
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);
    return now.toLocaleTimeString('pt-BR');
}

function useRecentPosts() {
    const [data, setData] = useState(null);
    useEffect(() => {
        api.listPosts(0, 5).then(setData).catch(() => setData({content: [], totalElements: 0}));
    }, []);
    return data;
}

export default function App() {
    const {user, isAdmin, logout} = useAuth();
    const navigate = useNavigate();
    const [booting, setBooting] = useState(firstVisit);
    const endBoot = useCallback(() => setBooting(false), []);
    const recent = useRecentPosts();

    // "Pressione DEL para entrar no Setup": a tecla Delete leva ao login.
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Delete' || e.target.closest('input, textarea')) return;
            navigate(isAdmin ? '/admin/novo' : '/login');
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [navigate, isAdmin]);

    if (booting) return <BootScreen onDone={endBoot}/>;

    return (
        <div className="frame">
            <header className="topbar">
                <Link to="/" className="brand" aria-label="Saga — início"><Logo/></Link>
                <p className="bios-line">
                    Blog de histórias, poesia e pensamentos<br/>
                    <span className="dim">Memória OK · {recent ? recent.totalElements : '…'} posts detectados</span>
                </p>
            </header>

            <div className="columns">
                <aside className="side">
                    <Box title="Sobre">
                        <p>Saga vem da mitologia nórdica e faz referência à deusa de mesmo nome.</p>
                        <p>Saga representa a arte de contar histórias.</p>
                    </Box>
                    <Box title="Menu">
                        <nav className="menu">
                            <NavLink to="/" end>Início</NavLink>
                            {isAdmin && <NavLink to="/admin/novo">Novo post</NavLink>}
                            {user
                                ? <button className="link" onClick={logout}>Sair ({user.username})</button>
                                : <NavLink to="/login">Entrar</NavLink>}
                        </nav>
                    </Box>
                </aside>

                <main className="center">
                    <Routes>
                        <Route path="/" element={<Home/>}/>
                        <Route path="/posts/:id" element={<PostPage/>}/>
                        <Route path="/login" element={<Login/>}/>
                        <Route path="/admin/novo" element={<AdminOnly><PostEditor/></AdminOnly>}/>
                        <Route path="/admin/posts/:id/editar" element={<AdminOnly><PostEditor/></AdminOnly>}/>
                        <Route path="*"
                               element={<p className="state">Página não encontrada. <Link to="/">Voltar ao
                                   início</Link></p>}/>
                    </Routes>
                </main>

                <aside className="side">
                    <Box title="Posts recentes">
                        {!recent && <p className="dim">Carregando…</p>}
                        {recent && recent.content.length === 0 && <p className="dim">Nenhum post ainda.</p>}
                        <ul className="recent">
                            {recent?.content.map((p) => (
                                <li key={p.id}>
                                    <Link to={`/posts/${p.id}`}>{p.title}</Link>
                                    <span className="dim">{formatDate(p.publishedAt)}</span>
                                </li>
                            ))}
                        </ul>
                    </Box>
                    <Box title="Status do sistema" dark>
                        <dl className="status">
                            <dt>Versão</dt><dd>Saga 1.0</dd>
                            <dt>Usuário</dt><dd>{user ? user.username : 'anônimo'}</dd>
                            <dt>Hora</dt><dd><Clock/></dd>
                        </dl>
                    </Box>
                </aside>
            </div>

            <footer className="bottombar">
                <span>Pressione <kbd>DEL</kbd> para {isAdmin ? 'escrever um novo post' : 'entrar'}</span>
                <span>© {new Date().getFullYear()} Saga<span className="cursor">_</span></span>
            </footer>
        </div>
    );
}
