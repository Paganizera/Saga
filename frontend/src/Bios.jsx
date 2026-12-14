// Peças do visual "tela de boot de BIOS": logotipo listrado, tela de
// inicialização com contagem de memória e caixas com barra de título.
import {useEffect, useState} from 'react';

// Logotipo: "Saga" em vermelho cortado por linhas pretas.
export const Logo = ({className = ''}) => <span className={`logo ${className}`}>Saga</span>;

export function Box({title, dark, children}) {
    return (
        <section className={`box${dark ? ' dark' : ''}`}>
            {title && <h2 className="box-title">{title}</h2>}
            <div className="box-body">{children}</div>
        </section>
    );
}

const TOTAL_KB = 65536;

// Tela de boot: mostra uma vez por sessão; qualquer tecla ou clique pula.
export function BootScreen({onDone}) {
    const [kb, setKb] = useState(0);
    const done = kb >= TOTAL_KB;

    useEffect(() => {
        const skip = () => onDone();
        window.addEventListener('keydown', skip);
        window.addEventListener('click', skip);
        const t = setInterval(() => setKb((k) => Math.min(TOTAL_KB, k + 2048)), 30);
        return () => {
            clearInterval(t);
            window.removeEventListener('keydown', skip);
            window.removeEventListener('click', skip);
        };
    }, [onDone]);

    useEffect(() => {
        if (!done) return;
        const t = setTimeout(onDone, 900);
        return () => clearTimeout(t);
    }, [done, onDone]);

    return (
        <div className="boot" role="status">
            <div className="boot-head">
                <Logo className="big"/>
                <p>Blog de histórias, poesia e pensamentos</p>
            </div>
            <p>Saga v1.0 — Inicializando…</p>
            <p>Verificando memória : <b>{String(kb).padStart(5, ' ')}K</b>{done && ' OK'}</p>
            {done && <>
                <p>Detectando posts ........ OK</p>
                <p>Detectando comentários .. OK</p>
            </>}
            <p className="boot-foot">Pressione qualquer tecla para pular<span className="cursor">_</span></p>
        </div>
    );
}
