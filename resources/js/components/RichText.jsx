import React, { useEffect, useRef } from 'react';

const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'P', 'DIV']);

function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

function sanitizeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.nodeValue || '');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const children = Array.from(node.childNodes, sanitizeNode).join('');
    const tag = node.tagName.toUpperCase();
    if (!allowedTags.has(tag)) return children;
    if (tag === 'BR') return '<br>';

    const safeTag = tag.toLowerCase();
    return `<${safeTag}>${children}</${safeTag}>`;
}

export function sanitizeRichTextHtml(value = '') {
    const parsed = new DOMParser().parseFromString(String(value), 'text/html');

    return Array.from(parsed.body.childNodes, sanitizeNode).join('');
}

function renderNode(node, key) {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const tag = node.tagName.toUpperCase();
    const children = Array.from(node.childNodes, (child, index) => renderNode(child, `${key}-${index}`));

    if (tag === 'BR') return <br key={key} />;
    if (tag === 'P' || tag === 'DIV') return <React.Fragment key={key}>{children}<br /></React.Fragment>;
    if (tag === 'B' || tag === 'STRONG' || tag === 'I' || tag === 'EM') {
        const safeTag = tag.toLowerCase();
        return React.createElement(safeTag, { key }, children);
    }

    return <React.Fragment key={key}>{children}</React.Fragment>;
}

export function RichText({ value = '' }) {
    const parsed = new DOMParser().parseFromString(String(value), 'text/html');
    const children = Array.from(parsed.body.childNodes, (node, index) => renderNode(node, `rich-${index}`));

    return <>{children}</>;
}

export function RichTextEditor({ value = '', onChange, placeholder = '', className = '' }) {
    const editorRef = useRef(null);

    useEffect(() => {
        if (editorRef.current) editorRef.current.innerHTML = sanitizeRichTextHtml(value);
    }, []);

    const applyFormat = (format) => {
        editorRef.current?.focus();
        document.execCommand(format, false);
        onChange(editorRef.current?.innerHTML || '');
    };

    return (
        <div className="grid gap-2">
            <div className="flex gap-2" role="group" aria-label="Format teks">
                <button type="button" aria-label="Tebalkan teks" title="Tebalkan teks" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat('bold')} className="grid size-9 place-items-center border border-white/10 font-semibold text-white/65 transition hover:border-gold/50 hover:text-gold"><strong>B</strong></button>
                <button type="button" aria-label="Miringkan teks" title="Miringkan teks" onMouseDown={(event) => event.preventDefault()} onClick={() => applyFormat('italic')} className="grid size-9 place-items-center border border-white/10 font-serif italic text-white/65 transition hover:border-gold/50 hover:text-gold">I</button>
            </div>
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Isi teks"
                data-placeholder={placeholder}
                className={`min-h-36 w-full border border-white/10 bg-[#0d0f11] px-3.5 py-3 text-base leading-6 text-white outline-none transition empty:before:pointer-events-none empty:before:text-white/15 empty:before:content-[attr(data-placeholder)] focus:border-gold/70 sm:text-sm [&_b]:font-bold [&_strong]:font-bold [&_i]:italic [&_em]:italic ${className}`}
                onInput={(event) => {
                    if (!event.currentTarget.textContent.trim()) event.currentTarget.innerHTML = '';
                    onChange(event.currentTarget.innerHTML);
                }}
                onPaste={(event) => {
                    event.preventDefault();
                    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
                    onChange(event.currentTarget.innerHTML);
                }}
            />
            <p className="text-[0.62rem] text-white/30">Pilih teks, lalu tekan B untuk bold atau I untuk italic.</p>
        </div>
    );
}
