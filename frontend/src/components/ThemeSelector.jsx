import React, { useEffect } from 'react'
import { useThemeStore } from '../store/useThemeStore'

const THEMES = [
	'light','dark','cupcake','bumblebee','emerald','corporate','synthwave','retro',
	'cyberpunk','valentine','halloween','garden','forest','aqua','lofi','pastel',
	'fantasy','wireframe','black','luxury','dracula','cmyk','autumn','business',
	'acid','lemonade','night','coffee','winter','dim','nord','sunset'
];

const ThemeSelector = () => {
	const { theme, setTheme } = useThemeStore();

	useEffect(() => {
		// Apply theme to document element so it affects entire app
		document.documentElement.setAttribute('data-theme', theme);
	}, [theme]);

	return (
		<select
			className="select select-bordered select-sm"
			value={theme}
			onChange={(e) => setTheme(e.target.value)}
		>
			{THEMES.map((t) => (
				<option key={t} value={t}>
					{t.charAt(0).toUpperCase() + t.slice(1)}
				</option>
			))}
		</select>
	);
}

export default ThemeSelector
