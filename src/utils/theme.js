const darkTheme = new Map([
	["--primary-bg-color", "#222"],
	["--secondary-bg-color", "#2f2f2f"],
	["--text-color", "#ffffff"],
	["--secondary-text-color", "#aaa"],
	["--button-color", "#8E1523"],
	["--borders-color", "#fff"],
]);

const lightTheme = new Map([
	["--primary-bg-color", "#fff"],
	["--secondary-bg-color", "#e3e3e3"],
	["--text-color", "#000"],
	["--secondary-text-color", "#2e2e2e"],
	["--button-color", "#1269e3"],
	["--borders-color", "#555"],
])

function setTheme(theme) {
  switch (theme) {
  case 'light':
	for (const [k, v] of lightTheme) {
	  document.documentElement.style.setProperty(k, v);
	}
	break;
  case 'dark':
	for (const [k, v] of darkTheme) {
	  document.documentElement.style.setProperty(k, v);
	}
	break;
  default:
	console.error(`invalid theme value: ${theme}`);
  }
}
