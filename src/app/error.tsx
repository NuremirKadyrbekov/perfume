'use client';
export default function ErrorPage({reset}:{reset:()=>void}) {return <main id="main" className="system-page"><h1>Не удалось загрузить коллекцию</h1><p>Попробуйте обновить страницу. Если сайт ещё не настроен, проверьте подключение Supabase.</p><button onClick={reset}>Попробовать снова</button><a href="/">На главную</a></main>;}
