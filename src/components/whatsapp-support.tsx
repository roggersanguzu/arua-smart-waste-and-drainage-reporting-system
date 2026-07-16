export function WhatsAppSupport() {
  const message = encodeURIComponent("Hello Arua Smart City. I need help with a waste or drainage report.");
  return (
    <a
      href={`https://wa.me/256786553418?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Arua sanitation support on WhatsApp"
      className="focus-ring group fixed bottom-4 right-3 z-[65] flex h-11 items-center gap-2 rounded-full border border-white/25 bg-[#25D366] px-3 text-white shadow-[0_12px_35px_rgba(18,71,45,.30)] transition hover:-translate-y-1 hover:bg-[#20bd5a] sm:bottom-5 sm:right-5"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" className="h-5 w-5 fill-current"><path d="M16.04 3a12.8 12.8 0 0 0-11.1 19.18L3.2 28.6l6.57-1.72A12.8 12.8 0 1 0 16.04 3Zm0 2.16a10.63 10.63 0 0 1 9.2 15.96 10.62 10.62 0 0 1-14.88 3.62l-.47-.28-3.79 1 1.01-3.7-.3-.48A10.64 10.64 0 0 1 16.04 5.16Zm-4.63 4.88c-.23 0-.6.09-.91.43-.31.34-1.2 1.17-1.2 2.86 0 1.68 1.23 3.31 1.4 3.54.17.23 2.41 3.68 5.84 5.16.81.35 1.45.56 1.95.72.82.26 1.56.22 2.14.13.66-.1 2.03-.83 2.32-1.63.29-.8.29-1.49.2-1.63-.08-.14-.31-.23-.65-.4-.34-.17-2.03-1-2.34-1.12-.31-.11-.54-.17-.77.17-.23.35-.88 1.12-1.08 1.35-.2.23-.4.26-.74.09-.34-.17-1.45-.54-2.76-1.7a10.34 10.34 0 0 1-1.9-2.37c-.2-.34-.02-.53.15-.7.15-.15.34-.4.51-.6.17-.2.23-.34.34-.57.11-.23.06-.43-.03-.6-.08-.17-.74-1.86-1.05-2.54-.26-.62-.53-.64-.77-.65h-.65Z"/></svg>
      <span className="hidden pr-1 text-[10px] font-extrabold sm:block">WhatsApp help</span>
    </a>
  );
}
