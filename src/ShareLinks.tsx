import { useEffect, useState } from 'react'
import { postShare } from './sada'

/*
 * Share links.
 *
 * Most of these have a single share endpoint and are plain links. Four are not:
 *
 *  - Mastodon has no central host — a post is composed on the server the reader
 *    has an account on — so its icon opens a field asking which one. It stays a
 *    <button> because it opens a form rather than navigating; a link with no
 *    href cannot be reached by keyboard. It is styled to match the rest.
 *  - Instagram and TikTok accept no shared link from the web at all. Neither
 *    publishes a share endpoint: Meta's documented Instagram intents carry
 *    media, not a page, and TikTok's Share Kit is a native SDK that wants an
 *    app id and a verified domain. The one route that genuinely reaches them
 *    is the device's own share sheet, so those two call navigator.share, and
 *    are not drawn at all where that does not exist — which is most desktop
 *    browsers. Their titles say the sheet is what opens, because a logo that
 *    silently did something else would be a small lie.
 *  - Copy link is a <button> too, and touches no third party at all.
 *
 * Snapchat is an ordinary link: https://www.snapchat.com/share?link= is Snap's
 * own documented Share Sheet API, a plain anchor with no SDK and no app id.
 * `link` is its only parameter, so the sentence the others carry is dropped
 * and the card comes from the og: tags.
 *
 * What the post looks like once shared comes from the og: tags in index.html.
 * Facebook and LinkedIn ignore any text passed to them and use only those tags;
 * the others take text as well.
 *
 * Brand logos are the official marks from simple-icons (CC0). The copy and
 * tick glyphs are drawn here — they are not anyone's trademark.
 */

const SITE_URL = 'https://palestinethanksyou.com'
const REMEMBERED = 'mastodon-instance'

const LOGO = {
	mastodon: 'M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z',
	bluesky: 'M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026',
	x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
	snapchat: 'M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z',
	instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
	tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
	facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
	linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
	reddit: 'M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z',
	telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
	whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
}

/* the two with no share endpoint of their own — see the note at the top */
const SHEET_ONLY: { name: 'instagram' | 'tiktok'; label: string }[] = [
	{ name: 'instagram', label: 'Instagram' },
	{ name: 'tiktok', label: 'TikTok' },
]

function Logo({ name }: { name: keyof typeof LOGO }) {
	return (
		<svg className="share-logo" viewBox="0 0 24 24" aria-hidden="true">
			<path d={LOGO[name]}/>
		</svg>
	)
}

function CopyGlyph({ done }: { done: boolean }) {
	return (
		<svg className="share-stroke-icon" viewBox="0 0 24 24" aria-hidden="true">
			{done
				? <path d="M20 6 9 17l-5-5"/>
				: (
					<>
						<rect x="9" y="9" width="12" height="12" rx="2"/>
						<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
					</>
				)}
		</svg>
	)
}

/* localStorage throws in Safari's lockdown mode and some private windows */
function remembered(): string {
	try {
		return localStorage.getItem(REMEMBERED) ?? ''
	} catch {
		return ''
	}
}

function remember(host: string) {
	try {
		localStorage.setItem(REMEMBERED, host)
	} catch {
		/* not worth telling anyone about */
	}
}

/* one or more dot-separated labels, no spaces — enough to reject a typo */
const LOOKS_LIKE_A_DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/

/*
 * Accepts 'mastodon.social', '@me@mastodon.social' or
 * 'https://mastodon.social/…', and returns '' for anything that isn't a
 * plausible host. Returning '' is what keeps the Share button disabled, so junk
 * can never reach window.open: without the check, 'evil.com?x=1' would build
 * https://evil.com?x=1/share (never hitting /share at all) and 'hello world'
 * would build a URL that fails to parse and open nothing, with no hint why.
 */
function hostFrom(input: string): string {
	const host = input
		.trim()
		.replace(/^https?:\/\//, '')
		.replace(/^.*@/, '')
		.split(/[/?#]/)[0]
		.toLowerCase()
	return LOOKS_LIKE_A_DOMAIN.test(host) ? host : ''
}

/* clipboard API needs a secure context; fall back for the cases it refuses */
async function copyToClipboard(value: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(value)
		return true
	} catch {
		try {
			const field = document.createElement('textarea')
			field.value = value
			field.setAttribute('readonly', '')
			field.style.cssText = 'position:fixed;top:-1000px'
			document.body.appendChild(field)
			field.select()
			const ok = document.execCommand('copy')
			field.remove()
			return ok
		} catch {
			return false
		}
	}
}

type Props = {
	/* the sentence that goes in the post, above the link */
	text: string
}

function ShareLinks({ text }: Props) {
	const [open, setOpen] = useState(false)
	const [instance, setInstance] = useState(remembered)
	const [copied, setCopied] = useState(false)
	/* read once: whether this browser has a share sheet to offer at all */
	const [hasShareSheet] = useState(() => typeof navigator.share === 'function')

	/* clear the tick, and cancel the timer if this unmounts first */
	useEffect(() => {
		if (!copied) return
		const timer = setTimeout(() => setCopied(false), 2000)
		return () => clearTimeout(timer)
	}, [copied])

	const post = `${text}\n\n${SITE_URL}`
	const url = encodeURIComponent(SITE_URL)
	const body = encodeURIComponent(post)
	const just = encodeURIComponent(text)

	const links: { name: keyof typeof LOGO; label: string; href: string }[] = [
		{ name: 'bluesky', label: 'Bluesky', href: `https://bsky.app/intent/compose?text=${body}` },
		{ name: 'x', label: 'X', href: `https://x.com/intent/post?text=${just}&url=${url}` },
		{ name: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
		{ name: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
		{ name: 'reddit', label: 'Reddit', href: `https://www.reddit.com/submit?url=${url}&title=${just}` },
		{ name: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${url}&text=${just}` },
		{ name: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${body}` },
		{ name: 'snapchat', label: 'Snapchat', href: `https://www.snapchat.com/share?link=${url}` },
	]

	/*
	 * Hand the link to the device's share sheet, where Instagram and TikTok
	 * appear if they are installed. Counted only once the sheet reports a
	 * share: dismissing it rejects, and a dismissal is not a share.
	 */
	async function shareViaSheet(name: 'instagram' | 'tiktok') {
		try {
			await navigator.share({ text: post, url: SITE_URL })
			postShare(name)
		} catch {
			/* dismissed, or the browser refused — either way, nothing happened */
		}
	}

	function submit(event: React.FormEvent) {
		event.preventDefault()
		const host = hostFrom(instance)
		if (!host) return
		remember(host)
		postShare('mastodon') // counted here, not on opening the field
		window.open(`https://${host}/share?text=${body}`, '_blank', 'noopener,noreferrer')
		setOpen(false)
	}

	return (
		<div className="share-links-wrap">
			<div className="share-links">
				<span className="visually-hidden">Share this page:</span>

				<button
					type="button"
					className="share-link"
					title="Share on Mastodon"
					aria-label="Share on Mastodon"
					aria-expanded={open}
					onClick={() => setOpen(o => !o)}
				>
					<Logo name="mastodon"/>
				</button>

				{links.map(l => (
					<a
						key={l.name}
						className="share-link"
						href={l.href}
						target="_blank"
						rel="noopener noreferrer"
						title={`Share on ${l.label}`}
						aria-label={`Share on ${l.label}`}
						onClick={() => postShare(l.name)}
					>
						<Logo name={l.name}/>
					</a>
				))}

				{hasShareSheet && SHEET_ONLY.map(s => (
					<button
						key={s.name}
						type="button"
						className="share-link"
						title={`${s.label} — opens your device's share sheet`}
						aria-label={`Share to ${s.label}, via your device's share sheet`}
						onClick={() => shareViaSheet(s.name)}
					>
						<Logo name={s.name}/>
					</button>
				))}

				<button
					type="button"
					className="share-link"
					title={copied ? 'Link copied' : 'Copy link'}
					aria-label={copied ? 'Link copied' : 'Copy link'}
					onClick={async () => {
						const done = await copyToClipboard(SITE_URL)
						if (done) postShare('copylink')
						setCopied(done)
					}}
				>
					<CopyGlyph done={copied}/>
				</button>
			</div>

			{open && (
				<form className="share-mastodon" onSubmit={submit}>
					<label htmlFor="mastodon-instance">Your Mastodon server</label>
					<div className="share-mastodon-row">
						<input
							id="mastodon-instance"
							name="instance"
							type="text"
							inputMode="url"
							autoComplete="off"
							autoFocus
							placeholder="mastodon.social"
							value={instance}
							onChange={e => setInstance(e.target.value)}
						/>
						<button type="submit" disabled={!hostFrom(instance)}>Share</button>
						<button type="button" onClick={() => setOpen(false)}>Cancel</button>
					</div>
				</form>
			)}
		</div>
	)
}

export default ShareLinks
