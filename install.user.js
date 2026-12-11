// ==UserScript==
// @name         Advanced Code Editor
// @namespace    https://github.com/ErilovNikita
// @version      1.0.3
// @author       ErilovNikita
// @description  Продвинутый редактор кода в NSMP
// @license      MIT
// @homepage     https://github.com/ErilovNikita/nsmp-advanced-code-editor#readme
// @homepageURL  https://github.com/ErilovNikita/nsmp-advanced-code-editor#readme
// @source       https://github.com/ErilovNikita/nsmp-advanced-code-editor.git
// @supportURL   https://github.com/ErilovNikita/nsmp-advanced-code-editor/issues
// @downloadURL  https://raw.githubusercontent.com/ErilovNikita/nsmp-advanced-code-editor/main/install.user.js
// @updateURL    https://raw.githubusercontent.com/ErilovNikita/nsmp-advanced-code-editor/main/install.user.js
// @match        *://*/sd/admin*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function() {
	"use strict";
	var KEY = "AdvancedCodeEditor";
	var PREFIX = "nsd-advanced-code-editor";
	var SCAN_INTERVAL_MS = 2e3;
	var STYLE_TEXT = ".nsd-advanced-code-editor{color:#303b49;text-align:left;background:#fff;min-width:0;font:11px -apple-system,BlinkMacSystemFont,sans-serif;position:relative;overflow:hidden;border:0!important;border-radius:0!important}.nsd-advanced-code-editor.CodeMirror{box-sizing:border-box;padding-right:var(--ide-minimap-width,84px);padding-bottom:var(--ide-footer-height,22px);text-align:left;min-height:180px;height:calc(var(--ide-height,360px) + var(--ide-footer-height,22px))!important;color:#263445!important;background:#fff!important;border:0!important;border-radius:0!important;font:12px/1.45 Liberation Mono,monospace!important}.nsd-advanced-code-editor .CodeMirror-scroll,.nsd-advanced-code-editor .CodeMirror-sizer,.nsd-advanced-code-editor .CodeMirror-lines{background:#fff!important}.nsd-advanced-code-editor .CodeMirror-lines{padding:6px 0!important}.nsd-advanced-code-editor.CodeMirror pre.CodeMirror-line,.nsd-advanced-code-editor.CodeMirror pre.CodeMirror-line-like{color:#263445;font:inherit!important;background:0 0!important;padding:0 8px!important}.nsd-advanced-code-editor .CodeMirror-gutters{background:#f6f8fa!important;border-right:1px solid #e8edf2!important}.nsd-advanced-code-editor .CodeMirror-linenumber{color:#8b97a5!important;min-width:0!important;padding:0 3px!important}.nsd-advanced-code-editor .CodeMirror-cursor{border-left:2px solid #386b9c!important}.nsd-advanced-code-editor .CodeMirror-selected{background:#dce9f7!important}.nsd-advanced-code-editor .CodeMirror-focused .CodeMirror-selected{background:#cde1f8!important}.nsd-advanced-code-editor .CodeMirror-activeline-background{background:#f3f7fb!important}.nsd-advanced-code-editor .CodeMirror-matchingbracket{background:#e4edf7;outline:1px solid #b7cce2;color:#245b91!important}.nsd-advanced-code-editor .cm-keyword{color:#8250a4!important}.nsd-advanced-code-editor .cm-atom,.nsd-advanced-code-editor .cm-number{color:#075da8!important}.nsd-advanced-code-editor .cm-def,.nsd-advanced-code-editor .cm-variable{color:#263445!important}.nsd-advanced-code-editor .cm-variable-2,.nsd-advanced-code-editor .cm-variable-3,.nsd-advanced-code-editor .cm-type{color:#167478!important}.nsd-advanced-code-editor .cm-string,.nsd-advanced-code-editor .cm-string-2{color:#9a471d!important}.nsd-advanced-code-editor .cm-comment{font-style:italic;color:#85909b!important}.nsd-advanced-code-editor .cm-comment.cm-ide-javadoc{color:#43864d!important}.nsd-advanced-code-editor .cm-operator{color:#536273!important}.nsd-advanced-code-editor .cm-meta{color:#946800!important}.nsd-advanced-code-editor .cm-property,.nsd-advanced-code-editor .cm-tag,.nsd-advanced-code-editor .cm-builtin{color:#285c95!important}.nsd-advanced-code-editor .cm-ide-attribute,.nsd-advanced-code-editor .cm-attribute{color:#9254b5!important}.nsd-advanced-code-editor .cm-ide-method{color:#285c95!important}.nsd-advanced-code-editor-minimap{z-index:999;top:0;right:0;bottom:var(--ide-footer-height,22px);cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;background:#fafbfd;width:84px;position:absolute;overflow:hidden}.nsd-advanced-code-editor-minimap *{-webkit-user-select:none;user-select:none}.nsd-advanced-code-editor-narrow{--ide-minimap-width:0px}.nsd-advanced-code-editor-narrow>.nsd-advanced-code-editor-minimap{display:none}.nsd-advanced-code-editor-minimap canvas{pointer-events:none;width:100%;height:100%;display:block}.nsd-advanced-code-editor-viewport{pointer-events:none;background:#729bc42b;border-left:2px solid #729bc4;position:absolute;left:0;right:0}.nsd-advanced-code-editor-minimap:focus-visible{outline-offset:-2px;outline:2px solid #386b9c}.nsd-advanced-code-editor-search{top:6px;right:calc(var(--ide-minimap-width,84px) + 6px);z-index:1000;width:360px;max-width:calc(100% - var(--ide-minimap-width,84px) - 12px);box-sizing:border-box;background:#fff;border:1px solid #dce3eb;border-radius:5px;align-items:center;gap:3px;padding:5px;font:11px -apple-system,BlinkMacSystemFont,sans-serif;display:flex;position:absolute;box-shadow:0 4px 18px #243b531a}.nsd-advanced-code-editor-search[hidden]{display:none}.nsd-advanced-code-editor-search-field{color:#8493a3;background:#f6f8fa;border:1px solid #e3e8ee;border-radius:4px;flex:1;align-items:center;gap:5px;min-width:0;padding:0 6px;display:flex}.nsd-advanced-code-editor-search-field:focus-within{border-color:#7fa9d1;box-shadow:0 0 0 2px #386b9c12}.nsd-advanced-code-editor-search input{color:#263445;width:100%;min-width:0;height:24px;font:inherit;background:0 0;padding:0;box-shadow:none!important;border:0!important;outline:0!important}.nsd-advanced-code-editor-search button{color:#536b83;cursor:pointer;background:0 0;border:0;border-radius:4px;flex:none;justify-content:center;align-items:center;width:24px;height:24px;padding:0;font:16px sans-serif;display:flex}.nsd-advanced-code-editor-search button:hover:not(:disabled){color:#245b91;background:#edf3f9}.nsd-advanced-code-editor-search button:disabled{opacity:.3;cursor:default}.nsd-advanced-code-editor-search button:focus-visible{outline-offset:-2px;outline:2px solid #7fa9d1}.nsd-advanced-code-editor-search-result{white-space:nowrap;text-align:center;color:#768391;font-variant-numeric:tabular-nums;flex:none;min-width:48px;padding:0 6px;font:10px/1.4 -apple-system,BlinkMacSystemFont,sans-serif}.nsd-advanced-code-editor .cm-ide-search-match{color:#263445!important;background:#fff0c7!important}.nsd-advanced-code-editor .nsd-fold-gutter{width:12px}.nsd-advanced-code-editor-fold-toggle{color:#8b97a5;cursor:pointer;width:12px;height:1.45em;font:inherit;text-align:center;background:0 0;border:0;padding:0;line-height:1.45;display:block}.nsd-advanced-code-editor-fold-toggle:hover{color:#386b9c;background:#e8eff7}.nsd-advanced-code-editor-fold-widget{color:#536b83;cursor:pointer;font:inherit;vertical-align:baseline;background:#edf3f9;border:1px solid #d7e2ed;border-radius:3px;margin:0 4px;padding:0 5px;line-height:1.2;display:inline-block}.wideEditor>.nsd-advanced-code-editor.CodeMirror{min-height:0;height:auto!important}.nsd-advanced-code-editor-comparison.CodeMirror{--ide-minimap-width:0px;--ide-footer-height:0px;min-height:0;padding:0;height:100%!important}.nsd-advanced-code-editor-comparison .CodeMirror-lines{padding:4px 0!important}.nsd-advanced-code-editor-status{z-index:1000;box-sizing:border-box;color:#768391;background:#fff;border-top:1px solid #e8edf2;justify-content:space-between;align-items:center;gap:8px;min-height:22px;padding:2px 8px;font:10px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;display:flex;position:absolute;bottom:0;left:0;right:0}.nsd-advanced-code-editor a.nsd-advanced-code-editor-credit{font:inherit;white-space:nowrap;margin-left:auto;color:#768391!important;text-decoration:none!important}.nsd-advanced-code-editor a.nsd-advanced-code-editor-credit:hover,.nsd-advanced-code-editor a.nsd-advanced-code-editor-credit:focus-visible{text-underline-offset:3px;text-decoration:underline!important}";
	var homepage = "https://github.com/ErilovNikita/nsmp-advanced-code-editor#readme";
	var author = "ErilovNikita";
	function node(tag, className, text) {
		const el = document.createElement(tag);
		if (className) el.className = className;
		if (text) el.textContent = text;
		return el;
	}
	function observeLayout(shell, footer, refresh) {
		let frame = 0;
		let destroyed = false;
		let previous = "";
		function update() {
			frame = 0;
			if (destroyed || !shell.isConnected) return;
			const { width, height } = shell.getBoundingClientRect();
			const size = `${width}:${height}:${footer.getBoundingClientRect().height}`;
			if (!width || !height || size === previous) return;
			previous = size;
			refresh();
		}
		function schedule() {
			if (!destroyed && !frame) frame = requestAnimationFrame(update);
		}
		const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
		if (observer) {
			observer.observe(shell);
			observer.observe(footer);
		} else window.addEventListener("resize", schedule);
		schedule();
		return () => {
			destroyed = true;
			observer?.disconnect();
			if (!observer) window.removeEventListener("resize", schedule);
			cancelAnimationFrame(frame);
		};
	}
	var KEYWORDS = new Set("abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record sealed permits yield".split(" "));
	function ensureMode(CM) {
		if (!CM || !CM.defineMode || CM.modes && CM.modes["nsd-java"]) return;
		CM.defineMode("nsd-java", function() {
			return {
				startState() {
					return {
						comment: false,
						quote: null,
						triple: false
					};
				},
				token(stream, state) {
					if (state.comment) {
						while (!stream.eol()) {
							if (stream.match("*/")) {
								state.comment = false;
								break;
							}
							stream.next();
						}
						return "comment";
					}
					if (state.quote) {
						while (!stream.eol()) {
							if (stream.match(state.triple ? state.quote.repeat(3) : state.quote)) {
								state.quote = null;
								break;
							}
							if (stream.next() === "\\") stream.next();
						}
						if (!state.triple) state.quote = null;
						return "string";
					}
					if (stream.eatSpace()) return null;
					if (stream.match("//")) {
						stream.skipToEnd();
						return "comment";
					}
					if (stream.match("/*")) {
						state.comment = true;
						while (!stream.eol()) {
							if (stream.match("*/")) {
								state.comment = false;
								break;
							}
							stream.next();
						}
						return "comment";
					}
					const ch = stream.peek();
					if (ch === "\"" || ch === "'") {
						state.triple = !!stream.match(ch.repeat(3));
						if (!state.triple) stream.next();
						state.quote = ch;
						return "string";
					}
					if (stream.match(/^@[\w.]+/)) return "meta";
					if (stream.match(/^\d[\w.]*/)) return "number";
					const word = stream.match(/^[\w$]+/);
					if (word) {
						if (/^(true|false|null)$/.test(word[0])) return "atom";
						if (KEYWORDS.has(word[0])) return "keyword";
						return /^[A-Z]/.test(word[0]) ? "type" : "variable";
					}
					stream.next();
					return /[+*=!<>?:&|%~^/-]/.test(ch ?? "") ? "operator" : null;
				}
			};
		});
	}
	function ensureJavaDocMode(CM) {
		if (!CM || !CM.defineMode || !CM.getMode || CM.modes && CM.modes["nsd-java-doc"]) return;
		CM.defineMode("nsd-java-doc", function(config, spec) {
			const s = spec;
			const base = CM.getMode(config, s?.base || "nsd-java");
			if (!base) return {};
			return {
				startState() {
					return {
						inner: CM.startState(base),
						doc: false,
						blockComment: false,
						memberPending: false,
						frames: []
					};
				},
				copyState(state) {
					return {
						inner: CM.copyState(base, state.inner),
						doc: state.doc,
						blockComment: state.blockComment,
						memberPending: state.memberPending,
						frames: state.frames.map((frame) => Object.assign({}, frame, frame.inner ? { inner: CM.copyState(base, frame.inner) } : {}))
					};
				},
				token(stream, state) {
					const frame = state.frames[state.frames.length - 1];
					if (frame && frame.kind === "string" && frame.delimiter) {
						const delimiter = frame.delimiter;
						if (stream.match(delimiter)) {
							state.frames.pop();
							return "string";
						}
						if (delimiter[0] === "\"" && stream.match("${")) {
							state.frames.push({
								kind: "expression",
								depth: 1,
								memberPending: false,
								inner: CM.startState(base)
							});
							return "meta";
						}
						while (!stream.eol()) {
							if (stream.match(delimiter, false) || delimiter[0] === "\"" && stream.match("${", false)) break;
							if (stream.next() === "\\") stream.next();
						}
						if (stream.eol() && delimiter.length === 1) state.frames.pop();
						return "string";
					}
					const scope = frame && frame.kind === "expression" ? frame : state;
					if (!state.blockComment) {
						const quote = stream.peek();
						if (quote === "\"" || quote === "'") {
							if (scope) scope.memberPending = false;
							const triple = quote.repeat(3);
							const delimiter = stream.match(triple) ? triple : stream.next();
							state.frames.push({
								kind: "string",
								delimiter
							});
							return "string";
						}
						if (frame && frame.kind === "expression") {
							if (stream.match("{")) {
								frame.memberPending = false;
								frame.depth = (frame.depth ?? 0) + 1;
								return "bracket";
							}
							if (stream.match("}")) {
								frame.memberPending = false;
								if (--frame.depth === 0) {
									state.frames.pop();
									return "meta";
								}
								return "bracket";
							}
						}
					}
					const inner = frame && frame.kind === "expression" ? frame.inner : state.inner;
					const style = base.token(stream, inner);
					const text = stream.current();
					if (!(style && /(?:^|\s)comment(?:\s|$)/.test(style))) {
						state.doc = false;
						state.blockComment = false;
						if (/^\s*$/.test(text)) return style;
						const member = scope.memberPending;
						if (scope) scope.memberPending = /^(?:\?|\*)?\.$/.test(text);
						if (member && /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(text) && !/(?:^|\s)(?:string|number|keyword)(?:\s|$)/.test(style || "")) return stream.match(/^\s*[(\{]/, false) ? "ide-method" : "ide-attribute";
						return style;
					}
					if (text.indexOf("/*") === 0) state.blockComment = true;
					if (text.indexOf("*/") >= 0) state.blockComment = false;
					if (text.indexOf("/**") === 0) state.doc = true;
					const doc = state.doc;
					if (text.indexOf("*/") >= 0) state.doc = false;
					return doc ? style + " ide-javadoc" : style;
				},
				innerMode(state) {
					return {
						mode: base,
						state: state.inner
					};
				},
				indent(state, text, line) {
					return base.indent ? base.indent(state.inner, text, line) : 0;
				},
				blankLine(state) {
					base.blankLine?.(state.inner);
				}
			};
		});
	}
	function ensureGroovyMode(CodeMirror) {
		if (!CodeMirror?.defineMode || CodeMirror.modes?.groovy) return;
		CodeMirror.defineMode("groovy", function(config) {
			function words(str) {
				var obj = {}, words = str.split(" ");
				for (var i = 0; i < words.length; ++i) obj[words[i]] = true;
				return obj;
			}
			var keywords = words("abstract as assert boolean break byte case catch char class const continue def default do double else enum extends final finally float for goto if implements import in instanceof int interface long native new package private protected public return short static strictfp super switch synchronized threadsafe throw throws trait transient try void volatile while");
			var blockKeywords = words("catch class def do else enum finally for if interface switch trait try while");
			var standaloneKeywords = words("return break continue");
			var atoms = words("null true false this");
			var curPunc;
			function tokenBase(stream, state) {
				var ch = stream.next();
				if (ch == "\"" || ch == "'") return startString(ch, stream, state);
				if (/[\[\]{}\(\),;\:\.]/.test(ch)) {
					curPunc = ch;
					return null;
				}
				if (/\d/.test(ch)) {
					stream.eatWhile(/[\w\.]/);
					if (stream.eat(/eE/)) {
						stream.eat(/\+\-/);
						stream.eatWhile(/\d/);
					}
					return "number";
				}
				if (ch == "/") {
					if (stream.eat("*")) {
						state.tokenize.push(tokenComment);
						return tokenComment(stream, state);
					}
					if (stream.eat("/")) {
						stream.skipToEnd();
						return "comment";
					}
					if (expectExpression(state.lastToken, false)) return startString(ch, stream, state);
				}
				if (ch == "-" && stream.eat(">")) {
					curPunc = "->";
					return null;
				}
				if (/[+\-*&%=<>!?|\/~]/.test(ch)) {
					stream.eatWhile(/[+\-*&%=<>|~]/);
					return "operator";
				}
				stream.eatWhile(/[\w\$_]/);
				if (ch == "@") {
					stream.eatWhile(/[\w\$_\.]/);
					return "meta";
				}
				if (state.lastToken == ".") return "property";
				if (stream.eat(":")) {
					curPunc = "proplabel";
					return "property";
				}
				var cur = stream.current();
				if (atoms.propertyIsEnumerable(cur)) return "atom";
				if (keywords.propertyIsEnumerable(cur)) {
					if (blockKeywords.propertyIsEnumerable(cur)) curPunc = "newstatement";
					else if (standaloneKeywords.propertyIsEnumerable(cur)) curPunc = "standalone";
					return "keyword";
				}
				return "variable";
			}
			tokenBase.isBase = true;
			function startString(quote, stream, state) {
				var tripleQuoted = false;
				if (quote != "/" && stream.eat(quote)) {
					if (stream.eat(quote)) tripleQuoted = true;
					else return "string";
				}
				function t(stream, state) {
					var escaped = false, next, end = !tripleQuoted;
					while ((next = stream.next()) != null) {
						if (next == quote && !escaped) {
							if (!tripleQuoted) break;
							if (stream.match(quote + quote)) {
								end = true;
								break;
							}
						}
						if (quote == "\"" && next == "$" && !escaped) {
							if (stream.eat("{")) {
								state.tokenize.push(tokenBaseUntilBrace());
								return "string";
							} else if (stream.match(/^\w/, false)) {
								state.tokenize.push(tokenVariableDeref);
								return "string";
							}
						}
						escaped = !escaped && next == "\\";
					}
					if (end) state.tokenize.pop();
					return "string";
				}
				state.tokenize.push(t);
				return t(stream, state);
			}
			function tokenBaseUntilBrace() {
				var depth = 1;
				function t(stream, state) {
					if (stream.peek() == "}") {
						depth--;
						if (depth == 0) {
							state.tokenize.pop();
							return state.tokenize[state.tokenize.length - 1](stream, state);
						}
					} else if (stream.peek() == "{") depth++;
					return tokenBase(stream, state);
				}
				t.isBase = true;
				return t;
			}
			function tokenVariableDeref(stream, state) {
				var next = stream.match(/^(\.|[\w\$_]+)/);
				if (!next || !stream.match(next[0] == "." ? /^[\w$_]/ : /^\./)) state.tokenize.pop();
				if (!next) return state.tokenize[state.tokenize.length - 1](stream, state);
				return next[0] == "." ? null : "variable";
			}
			function tokenComment(stream, state) {
				var maybeEnd = false, ch;
				while (ch = stream.next()) {
					if (ch == "/" && maybeEnd) {
						state.tokenize.pop();
						break;
					}
					maybeEnd = ch == "*";
				}
				return "comment";
			}
			function expectExpression(last, newline) {
				return !last || last == "operator" || last == "->" || /[\.\[\{\(,;:]/.test(last) || last == "newstatement" || last == "keyword" || last == "proplabel" || last == "standalone" && !newline;
			}
			function Context(indented, column, type, align, prev) {
				this.indented = indented;
				this.column = column;
				this.type = type;
				this.align = align;
				this.prev = prev;
			}
			function pushContext(state, col, type) {
				return state.context = new Context(state.indented, col, type, null, state.context);
			}
			function popContext(state) {
				var t = state.context.type;
				if (t == ")" || t == "]" || t == "}") state.indented = state.context.indented;
				return state.context = state.context.prev;
			}
			return {
				startState: function(basecolumn) {
					return {
						tokenize: [tokenBase],
						context: new Context((basecolumn || 0) - config.indentUnit, 0, "top", false),
						indented: 0,
						startOfLine: true,
						lastToken: null
					};
				},
				token: function(stream, state) {
					var ctx = state.context;
					if (stream.sol()) {
						if (ctx.align == null) ctx.align = false;
						state.indented = stream.indentation();
						state.startOfLine = true;
						if (ctx.type == "statement" && !expectExpression(state.lastToken, true)) {
							popContext(state);
							ctx = state.context;
						}
					}
					if (stream.eatSpace()) return null;
					curPunc = null;
					var style = state.tokenize[state.tokenize.length - 1](stream, state);
					if (style == "comment") return style;
					if (ctx.align == null) ctx.align = true;
					if ((curPunc == ";" || curPunc == ":") && ctx.type == "statement") popContext(state);
					else if (curPunc == "->" && ctx.type == "statement" && ctx.prev.type == "}") {
						popContext(state);
						state.context.align = false;
					} else if (curPunc == "{") pushContext(state, stream.column(), "}");
					else if (curPunc == "[") pushContext(state, stream.column(), "]");
					else if (curPunc == "(") pushContext(state, stream.column(), ")");
					else if (curPunc == "}") {
						while (ctx.type == "statement") ctx = popContext(state);
						if (ctx.type == "}") ctx = popContext(state);
						while (ctx.type == "statement") ctx = popContext(state);
					} else if (curPunc == ctx.type) popContext(state);
					else if (ctx.type == "}" || ctx.type == "top" || ctx.type == "statement" && curPunc == "newstatement") pushContext(state, stream.column(), "statement");
					state.startOfLine = false;
					state.lastToken = curPunc || style;
					return style;
				},
				indent: function(state, textAfter) {
					if (!state.tokenize[state.tokenize.length - 1].isBase) return CodeMirror.Pass;
					var firstChar = textAfter && textAfter.charAt(0), ctx = state.context;
					if (ctx.type == "statement" && !expectExpression(state.lastToken, true)) ctx = ctx.prev;
					var closing = firstChar == ctx.type;
					if (ctx.type == "statement") return ctx.indented + (firstChar == "{" ? 0 : config.indentUnit);
					else if (ctx.align) return ctx.column + (closing ? 0 : 1);
					else return ctx.indented + (closing ? 0 : config.indentUnit);
				},
				electricChars: "{}",
				closeBrackets: { triples: "'\"" },
				fold: "brace",
				blockCommentStart: "/*",
				blockCommentEnd: "*/",
				lineComment: "//"
			};
		});
		CodeMirror.defineMIME("text/x-groovy", "groovy");
	}
	function ensureXmlGroovyMode(CM) {
		if (!CM?.defineMode || !CM.getMode || !CM.startState || !CM.copyState || !CM.modes?.xml || CM.modes["nsd-xml-groovy"]) return;
		CM.defineMode("nsd-xml-groovy", (config) => {
			const xml = CM.getMode(config, "application/xml");
			const groovy = CM.getMode(config, "groovy");
			return {
				startState() {
					return {
						xml: CM.startState(xml),
						groovy: CM.startState(groovy),
						cdata: false
					};
				},
				copyState(state) {
					return {
						xml: CM.copyState(xml, state.xml),
						groovy: CM.copyState(groovy, state.groovy),
						cdata: state.cdata
					};
				},
				token(stream, state) {
					if (state.cdata && stream.match("]]>", false)) {
						state.cdata = false;
						return xml.token(stream, state.xml);
					}
					if (state.cdata) {
						const end = stream.string.indexOf("]]>", stream.pos);
						const original = stream.string;
						if (end >= 0) stream.string = original.slice(0, end);
						try {
							const style = groovy.token(stream, state.groovy);
							return (style ? style + " " : "") + "nsd-groovy";
						} finally {
							stream.string = original;
						}
					}
					const opening = stream.match("<![CDATA[", false);
					const original = stream.string;
					if (opening) stream.string = original.slice(0, stream.pos + 9);
					let style;
					try {
						style = xml.token(stream, state.xml);
					} finally {
						stream.string = original;
					}
					if (opening && style === "atom") {
						state.cdata = true;
						state.groovy = CM.startState(groovy);
					}
					return style;
				},
				blankLine(state) {
					(state.cdata ? groovy : xml).blankLine?.(state.cdata ? state.groovy : state.xml);
				},
				indent(state, text, line) {
					return (state.cdata ? groovy : xml).indent?.(state.cdata ? state.groovy : state.xml, text, line) ?? 0;
				},
				innerMode(state) {
					return state.cdata ? {
						mode: groovy,
						state: state.groovy
					} : {
						mode: xml,
						state: state.xml
					};
				},
				electricChars: "/>"
			};
		});
	}
	function createSearch(cm, shell) {
		const panel = node("div", PREFIX + "-search");
		panel.hidden = true;
		panel.setAttribute("role", "search");
		const field = node("div", PREFIX + "-search-field");
		const icon = node("span", "", "⌕");
		icon.setAttribute("aria-hidden", "true");
		const input = node("input");
		input.type = "text";
		input.placeholder = "Найти в коде…";
		input.setAttribute("aria-label", "Поиск по коду");
		field.append(icon, input);
		const result = node("span", PREFIX + "-search-result");
		result.setAttribute("role", "status");
		result.setAttribute("aria-live", "polite");
		let matches = [];
		let current = -1;
		let marker = null;
		let overlay = null;
		function clear() {
			if (marker) marker.clear();
			marker = null;
			if (overlay) cm.removeOverlay(overlay);
			overlay = null;
		}
		function button(label, title, action) {
			const b = node("button", "", label);
			b.type = "button";
			b.title = title;
			b.setAttribute("aria-label", title);
			b.addEventListener("click", action);
			return b;
		}
		const previous = button("↑", "Предыдущее совпадение (Shift + Enter)", () => navigate(-1));
		const next = button("↓", "Следующее совпадение (Enter)", () => navigate(1));
		function count() {
			result.textContent = (current < 0 ? 0 : current + 1) + " из " + matches.length;
			previous.disabled = next.disabled = !matches.length;
		}
		function select() {
			if (marker) marker.clear();
			marker = null;
			if (current >= 0) {
				const match = matches[current];
				const from = cm.posFromIndex(match.from);
				const to = cm.posFromIndex(match.to);
				cm.setSelection(from, to);
				cm.scrollIntoView({
					from,
					to
				}, 50);
				marker = cm.markText(from, to, { css: "background:#ffd68a;outline:1px solid #d9a441;color:#263445" });
			}
			count();
		}
		function navigate(delta) {
			if (!matches.length) return;
			current = (current + delta + matches.length) % matches.length;
			select();
		}
		function rebuild() {
			clear();
			matches = [];
			current = -1;
			const query = input.value;
			if (query) {
				const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
				const regex = new RegExp(escaped, "gi");
				const text = cm.getValue();
				let match;
				while (match = regex.exec(text)) matches.push({
					from: match.index,
					to: match.index + match[0].length
				});
				const cursor = cm.indexFromPos(cm.getCursor("from"));
				current = matches.findIndex((item) => item.from >= cursor);
				if (current < 0 && matches.length) current = 0;
				const tokenRegex = new RegExp(escaped, "i");
				overlay = { token(stream) {
					if (stream.match(tokenRegex)) return "ide-search-match";
					while (!stream.eol()) {
						stream.next();
						if (stream.match(tokenRegex, false)) break;
					}
					return null;
				} };
				cm.addOverlay(overlay);
			}
			select();
		}
		function close() {
			panel.hidden = true;
			clear();
			cm.focus();
		}
		panel.append(field, result, previous, next, button("×", "Закрыть поиск (Esc)", close));
		shell.append(panel);
		input.addEventListener("input", rebuild);
		panel.addEventListener("keydown", (event) => {
			if (event.key === "Enter" || event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				if (event.key === "Escape") close();
				else navigate(event.shiftKey ? -1 : 1);
			}
		});
		function change() {
			if (!panel.hidden) rebuild();
		}
		cm.on("change", change);
		count();
		return {
			open() {
				const selection = cm.getSelection();
				if (selection && !/[\r\n]/.test(selection)) input.value = selection;
				panel.hidden = false;
				input.focus();
				input.select();
				rebuild();
			},
			destroy() {
				clear();
				cm.off("change", change);
				panel.remove();
			}
		};
	}
	function createMinimap(cm, shell) {
		const map = node("div", PREFIX + "-minimap");
		map.tabIndex = 0;
		map.setAttribute("role", "slider");
		map.setAttribute("aria-label", "Миникарта кода");
		map.setAttribute("aria-valuemin", "1");
		const canvas = node("canvas");
		const viewport = node("div", PREFIX + "-viewport");
		map.append(canvas, viewport);
		shell.append(map);
		const context = canvas.getContext("2d");
		let frame = 0;
		let dirty = true;
		let scale = 3;
		const offset = 0;
		function draw() {
			frame = 0;
			const footer = shell.querySelector("." + PREFIX + "-status");
			shell.style.setProperty("--ide-footer-height", (footer ? footer.getBoundingClientRect().height : 22) + "px");
			const height = map.clientHeight;
			const width = map.clientWidth;
			if (!height || !width || !context) return;
			const count = cm.lineCount();
			const scroll = cm.getScrollInfo();
			const first = cm.lineAtHeight(scroll.top, "local");
			const last = cm.lineAtHeight(scroll.top + scroll.clientHeight, "local");
			scale = Math.min(3, height / Math.max(count, 1));
			const ratio = window.devicePixelRatio || 1;
			if (dirty || canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
				canvas.width = Math.round(width * ratio);
				canvas.height = Math.round(height * ratio);
				context.setTransform(ratio, 0, 0, ratio, 0, 0);
				context.clearRect(0, 0, width, height);
				context.font = "3px monospace";
				context.textBaseline = "top";
				const step = Math.max(1, Math.ceil(count / Math.max(height * 2, 1)));
				for (let line = 0; line < count; line += step) {
					const text = cm.getLine(line).replace(/\t/g, "    ").slice(0, 72);
					context.fillStyle = /^\s*\/\//.test(text) ? "#7b9870" : /\b(class|import|public|return|if|for|new)\b/.test(text) ? "#9871ac" : "#7e94a9";
					context.fillText(text, 5, line * scale, width - 10);
				}
				dirty = false;
			}
			const top = Math.min(height - 4, first * scale);
			viewport.style.top = top + "px";
			viewport.style.height = Math.min(height - top, Math.max(4, (last - first + 1) * scale)) + "px";
			map.setAttribute("aria-valuemax", String(count));
			map.setAttribute("aria-valuenow", String(first + 1));
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(draw);
		}
		function change() {
			dirty = true;
			schedule();
		}
		function jump(event) {
			const line = Math.max(0, Math.min(cm.lineCount() - 1, Math.floor((event.clientY - map.getBoundingClientRect().top + offset) / scale)));
			cm.scrollTo(null, Math.max(0, cm.heightAtLine(line, "local") - cm.getScrollInfo().clientHeight / 2));
		}
		map.addEventListener("pointerdown", (event) => {
			if (event.button !== 0) return;
			event.preventDefault();
			map.focus({ preventScroll: true });
			map.setPointerCapture(event.pointerId);
			jump(event);
		});
		map.addEventListener("selectstart", (event) => event.preventDefault());
		map.addEventListener("dragstart", (event) => event.preventDefault());
		map.addEventListener("pointermove", (event) => {
			if (map.hasPointerCapture(event.pointerId)) jump(event);
		});
		map.addEventListener("keydown", (event) => {
			if (![
				"ArrowUp",
				"ArrowDown",
				"PageUp",
				"PageDown",
				"Home",
				"End"
			].includes(event.key)) return;
			event.preventDefault();
			const scroll = cm.getScrollInfo();
			const delta = event.key.startsWith("Page") ? scroll.clientHeight : cm.defaultTextHeight();
			cm.scrollTo(null, event.key === "Home" ? 0 : event.key === "End" ? scroll.height : scroll.top + (/Up$/.test(event.key) ? -delta : delta));
		});
		cm.on("change", change);
		cm.on("scroll", schedule);
		cm.on("refresh", schedule);
		schedule();
		return {
			refresh: change,
			destroy() {
				cancelAnimationFrame(frame);
				cm.off("change", change);
				cm.off("scroll", schedule);
				cm.off("refresh", schedule);
				map.remove();
			}
		};
	}
	function collectXmlFoldRanges(cm) {
		const lines = [];
		const offsets = [];
		let length = 0;
		for (let line = cm.firstLine(); line <= cm.lastLine(); line++) {
			offsets.push(length);
			const text = cm.getLine(line);
			lines.push(text);
			length += text.length + 1;
		}
		const source = lines.join("\n");
		function position(offset) {
			let low = 0, high = offsets.length;
			while (low + 1 < high) {
				const middle = low + high >>> 1;
				if (offsets[middle] <= offset) low = middle;
				else high = middle;
			}
			return {
				line: low + cm.firstLine(),
				ch: offset - offsets[low]
			};
		}
		const ranges = new Map();
		const stack = [];
		function add(from, to) {
			const range = {
				from: position(from),
				to: position(to)
			};
			const old = ranges.get(range.from.line);
			if (range.to.line > range.from.line && (!old || old.from.ch > range.from.ch)) ranges.set(range.from.line, range);
		}
		for (const match of source.matchAll(/<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<\?[\s\S]*?(?:\?>|$)|<!DOCTYPE(?:[^>"'\[]|"[^"]*"|'[^']*'|\[[\s\S]*?\])*?>|<\/?([\w:.-]+)(?:[^<>"']|"[^"]*"|'[^']*')*>/g)) {
			const text = match[0], start = match.index;
			if (text.startsWith("<![CDATA[")) {
				if (text.endsWith("]]>")) add(start + 9, start + text.length - 3);
			} else if (text.startsWith("<!--")) {
				if (text.endsWith("-->")) add(start + 4, start + text.length - 3);
			} else if (match[1]) {
				if (text.startsWith("</")) {
					const top = stack[stack.length - 1];
					if (top?.name === match[1]) {
						stack.pop();
						add(top.end, start);
					} else stack.length = 0;
				} else if (!/\/\s*>$/.test(text)) stack.push({
					name: match[1],
					end: start + text.length
				});
			}
		}
		return ranges;
	}
	var FOLD_GUTTER = "nsd-fold-gutter";
	function collectFoldRanges(cm, xml = false) {
		const stack = [];
		const ranges = new Map();
		for (let line = cm.firstLine(); line <= cm.lastLine(); line++) cm.getLineTokens(line, true).forEach((token) => {
			if (xml && !/(?:^|\s)nsd-groovy(?:\s|$)/.test(token.type || "")) {
				if (token.type === "atom" && /<!\[CDATA\[|\]\]>/.test(token.string)) stack.length = 0;
				return;
			}
			if (/(?:^|\s)(?:string(?:-2)?|comment|meta)(?:\s|$)/.test(token.type || "")) return;
			for (let offset = 0; offset < token.string.length; offset++) {
				const ch = token.start + offset;
				if (token.string[offset] === "{") stack.push({
					line,
					ch: ch + 1
				});
				else if (token.string[offset] === "}" && stack.length) {
					const from = stack.pop();
					if (line > from.line) {
						const old = ranges.get(from.line);
						if (!old || from.ch < old.from.ch) ranges.set(from.line, {
							from,
							to: {
								line,
								ch
							}
						});
					}
				}
			}
		});
		if (xml) collectXmlFoldRanges(cm).forEach((range, line) => {
			const old = ranges.get(line);
			if (!old || range.from.ch < old.from.ch) ranges.set(line, range);
		});
		return ranges;
	}
	function createFolding(cm, xml = false) {
		const originalGutters = cm.getOption("gutters");
		const nextGutters = (originalGutters ?? ["CodeMirror-linenumbers"]).filter((name) => typeof name === "string" ? name !== "CodeMirror-foldgutter" && name !== FOLD_GUTTER : name.className !== FOLD_GUTTER).concat(FOLD_GUTTER);
		cm.setOption("gutters", nextGutters);
		const folded = new Set();
		let ranges = new Map();
		let timer = 0;
		let destroyed = false;
		function foldedAt(line) {
			for (const marker of folded) {
				const found = marker.find();
				if (found && "from" in found && found.from.line === line) return marker;
			}
			return null;
		}
		function toggle(line) {
			if (timer) {
				clearTimeout(timer);
				rebuild();
			}
			const existing = foldedAt(line);
			if (existing) {
				existing.clear();
				return;
			}
			const range = ranges.get(line);
			if (!range) return;
			const widget = node("button", PREFIX + "-fold-widget", "…");
			widget.type = "button";
			widget.title = "Развернуть блок";
			widget.setAttribute("aria-label", "Развернуть блок");
			const marker = cm.markText(range.from, range.to, {
				collapsed: true,
				replacedWith: widget,
				clearOnEnter: true,
				inclusiveLeft: false,
				inclusiveRight: false
			});
			folded.add(marker);
			widget.addEventListener("click", (event) => {
				event.preventDefault();
				marker.clear();
			});
			marker.on("clear", () => {
				folded.delete(marker);
				if (!destroyed) {
					render();
					cm.refresh();
				}
			});
			render();
			cm.refresh();
		}
		function render() {
			cm.operation(() => {
				cm.clearGutter(FOLD_GUTTER);
				ranges.forEach((_range, line) => {
					const collapsed = !!foldedAt(line);
					const arrow = node("button", PREFIX + "-fold-toggle", collapsed ? "▸" : "▾");
					arrow.type = "button";
					arrow.title = collapsed ? "Развернуть блок" : "Свернуть блок";
					arrow.setAttribute("aria-label", arrow.title + ", строка " + (line + 1));
					arrow.setAttribute("aria-expanded", String(!collapsed));
					arrow.addEventListener("click", (event) => {
						event.preventDefault();
						event.stopPropagation();
						toggle(line);
					});
					cm.setGutterMarker(line, FOLD_GUTTER, arrow);
				});
			});
		}
		function rebuild() {
			timer = 0;
			ranges = collectFoldRanges(cm, xml);
			render();
		}
		function change() {
			clearTimeout(timer);
			timer = window.setTimeout(rebuild, 120);
		}
		function gutterClick(_instance, line, name) {
			if (name === FOLD_GUTTER) toggle(line);
		}
		cm.on("changes", change);
		cm.on("gutterClick", gutterClick);
		rebuild();
		return { destroy() {
			destroyed = true;
			clearTimeout(timer);
			cm.off("changes", change);
			cm.off("gutterClick", gutterClick);
			folded.forEach((marker) => marker.clear());
			folded.clear();
			cm.clearGutter(FOLD_GUTTER);
			cm.setOption("gutters", originalGutters ?? ["CodeMirror-linenumbers"]);
		} };
	}
	function toggleLineComments(cm, xml = false) {
		if (cm.getOption("readOnly")) return;
		const lines = new Set();
		cm.listSelections().forEach((range) => {
			const from = range.anchor.line < range.head.line || range.anchor.line === range.head.line && range.anchor.ch <= range.head.ch ? range.anchor : range.head;
			const to = from === range.anchor ? range.head : range.anchor;
			const last = to.line > from.line && to.ch === 0 ? to.line - 1 : to.line;
			for (let line = from.line; line <= last; line++) lines.add(line);
		});
		const selectedLines = Array.from(lines).sort((a, b) => a - b);
		const targets = Array.from(lines).sort((a, b) => a - b).filter((line) => /\S/.test(cm.getLine(line)));
		if (!targets.length) return;
		if (xml && !targets.every((line) => cm.getLineTokens(line, true).filter((token) => token.string.trim()).every((token) => /(?:^|\s)nsd-groovy(?:\s|$)/.test(token.type || "")))) {
			toggleXmlComments(cm, selectedLines);
			return;
		}
		const uncomment = targets.every((line) => /^\s*\/\//.test(cm.getLine(line)));
		cm.operation(() => {
			targets.forEach((line) => {
				const text = cm.getLine(line);
				const indent = text.match(/^\s*/)[0].length;
				if (uncomment) {
					const length = text.slice(indent, indent + 3) === "// " ? 3 : 2;
					cm.replaceRange("", {
						line,
						ch: indent
					}, {
						line,
						ch: indent + length
					}, "+comment");
				} else cm.replaceRange("// ", {
					line,
					ch: indent
				}, void 0, "+comment");
			});
		});
	}
	function toggleXmlComments(cm, lines) {
		const groups = [];
		lines.forEach((line) => {
			const group = groups[groups.length - 1];
			if (group && line === group[group.length - 1] + 1) group.push(line);
			else groups.push([line]);
		});
		const edits = groups.map((group) => {
			const nonempty = group.filter((line) => /\S/.test(cm.getLine(line)));
			if (!nonempty.length) return null;
			const first = nonempty[0], last = nonempty[nonempty.length - 1];
			const from = {
				line: first,
				ch: cm.getLine(first).search(/\S/)
			};
			const to = {
				line: last,
				ch: cm.getLine(last).trimEnd().length
			};
			const text = cm.getRange(from, to);
			if (text.startsWith("<!--") && text.endsWith("-->")) {
				const inner = text.slice(4, -3);
				if (inner.includes("<!--") || inner.includes("-->")) return null;
				return {
					from,
					to,
					text: inner.replace(/^ /, "").replace(/ $/, "")
				};
			}
			if (text.includes("--") || group.some((line) => cm.getLineTokens(line, true).some((token) => /(?:^|\s)comment(?:\s|$)/.test(token.type || "")))) return null;
			return {
				from,
				to,
				text: "<!-- " + text + " -->"
			};
		});
		if (edits.some((edit) => !edit)) return;
		cm.operation(() => {
			edits.reverse().forEach((edit) => {
				if (edit) cm.replaceRange(edit.text, edit.from, edit.to, "+comment");
			});
		});
	}
	function mount(cm, records) {
		if (records.has(cm) || !cm.getWrapperElement || !cm.on || !cm.off) return;
		const editor = cm.getWrapperElement();
		if (!editor || !editor.isConnected || editor.closest(".nsd-advanced-code-editor")) return;
		const comparison = /^#adminLogRecord:/.test(window.location?.hash ?? "") || !!editor.closest(".CodeMirror-merge, .mergely-column");
		const CM = window.CodeMirror || (cm.constructor ?? void 0);
		ensureMode(CM);
		ensureJavaDocMode(CM);
		ensureGroovyMode(CM);
		ensureXmlGroovyMode(CM);
		const options = {};
		[
			"mode",
			"theme",
			"lineNumbers",
			"lineWrapping",
			"dragDrop"
		].forEach((k) => {
			options[k] = cm.getOption(k);
		});
		const mode = options.mode;
		const modeName = typeof mode === "string" ? mode : mode?.name;
		const xml = modeName === "xml" || /(?:^|\/)xml$|\+xml$/.test(modeName ?? "");
		const shell = editor;
		const originalStyle = editor.getAttribute("style");
		shell.classList.add(PREFIX);
		if (comparison) shell.classList.add(PREFIX + "-comparison");
		shell.style.setProperty("--ide-height", Math.max(320, editor.getBoundingClientRect().height) + "px");
		const status = node("div", PREFIX + "-status");
		const position = node("span");
		const info = node("span");
		const credit = node("a", PREFIX + "-credit", `Made with ❤️ by @${author}`);
		credit.href = homepage;
		credit.target = "_blank";
		credit.rel = "noopener noreferrer";
		status.append(position, info, credit);
		function update() {
			const p = cm.getCursor();
			position.textContent = "Стр " + (p.line + 1) + ", стлб " + (p.ch + 1) + "  ·  Строк: " + cm.lineCount();
			info.textContent = cm.getOption("readOnly") ? "Только чтение" : "";
			info.hidden = !cm.getOption("readOnly");
		}
		function setLanguage() {
			const mime = "text/x-java";
			const spec = CM?.mimeModes?.[mime];
			const name = typeof spec === "string" ? spec : spec && spec.name;
			if (CM?.modes && name && CM.modes[name]) cm.setOption("mode", mime);
			else if (CM?.modes && CM.modes["nsd-java"]) cm.setOption("mode", "nsd-java");
			if (CM?.modes && CM.modes["nsd-java-doc"]) {
				const currentMode = cm.getOption("mode");
				const baseMode = typeof currentMode === "string" ? currentMode : void 0;
				cm.setOption("mode", {
					name: "nsd-java-doc",
					...baseMode ? { base: baseMode } : {}
				});
			}
			update();
		}
		if (!comparison) shell.append(status);
		cm.setOption("lineNumbers", true);
		cm.setOption("theme", "default");
		cm.setOption("dragDrop", false);
		const search = createSearch(cm, shell);
		const keymap = {
			"Cmd-/": () => toggleLineComments(cm, xml),
			"Ctrl-/": () => toggleLineComments(cm, xml),
			"Cmd-F": () => search.open(),
			"Ctrl-F": () => search.open()
		};
		cm.addKeyMap(keymap);
		const onKey = (event) => {
			if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && !event.isComposing && (event.code === "KeyF" || event.key.toLowerCase() === "f")) {
				event.preventDefault();
				event.stopPropagation();
				search.open();
				return;
			}
			if (event.code !== "Slash" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.isComposing) return;
			event.preventDefault();
			event.stopPropagation();
			toggleLineComments(cm, xml);
		};
		shell.addEventListener("keydown", onKey, true);
		const onDrag = (event) => {
			event.preventDefault();
			event.stopImmediatePropagation();
			if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
		};
		const dragEvents = [
			"dragstart",
			"dragenter",
			"dragover",
			"drop"
		];
		dragEvents.forEach((name) => shell.addEventListener(name, onDrag, true));
		const minimap = comparison ? null : createMinimap(cm, shell);
		if (xml && !comparison && CM?.modes?.["nsd-xml-groovy"]) cm.setOption("mode", "nsd-xml-groovy");
		if (comparison || xml) update();
		else setLanguage();
		const folding = comparison ? null : createFolding(cm, xml);
		cm.on("cursorActivity", update);
		cm.on("change", update);
		function resizeLayout() {
			shell.classList.toggle(PREFIX + "-narrow", shell.getBoundingClientRect().width < 600);
			cm.refresh();
			minimap?.refresh();
		}
		const stopResize = observeLayout(shell, status, resizeLayout);
		records.set(cm, {
			shell,
			cleanup() {
				stopResize();
				folding?.destroy();
				minimap?.destroy();
				search.destroy();
				cm.removeKeyMap(keymap);
				shell.removeEventListener("keydown", onKey, true);
				dragEvents.forEach((name) => shell.removeEventListener(name, onDrag, true));
				cm.off("cursorActivity", update);
				cm.off("change", update);
				status.remove();
				shell.classList.remove(PREFIX, PREFIX + "-narrow", PREFIX + "-comparison");
				if (originalStyle === null) editor.removeAttribute("style");
				else editor.setAttribute("style", originalStyle);
				Object.keys(options).forEach((k) => {
					cm.setOption(k, options[k]);
				});
				if (editor.isConnected) cm.refresh();
			}
		});
	}
	function createScanner(records) {
		let timer = null;
		function scan() {
			timer = null;
			records.forEach((record, cm) => {
				if (!record.shell.isConnected) {
					record.cleanup();
					records.delete(cm);
				}
			});
			const candidates = new Set();
			document.querySelectorAll(".CodeMirror").forEach((el) => {
				const cm = el.CodeMirror;
				if (cm) candidates.add(cm);
			});
			Object.keys(window).filter((k) => /^cm\d+$/.test(k)).forEach((k) => {
				try {
					const cm = window[k];
					if (cm) candidates.add(cm);
				} catch {}
			});
			candidates.forEach((cm) => {
				try {
					mount(cm, records);
				} catch (error) {
					console.error("[AdvancedCodeEditor]", error);
				}
			});
		}
		function schedule() {
			if (timer === null) timer = window.setTimeout(scan, 150);
		}
		const observer = new MutationObserver((mutations) => {
			if (mutations.some((m) => !m.target.closest?.(`.nsd-advanced-code-editor`))) schedule();
		});
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true
		});
		const interval = window.setInterval(scan, SCAN_INTERVAL_MS);
		return {
			scan,
			destroy() {
				observer.disconnect();
				if (timer !== null) clearTimeout(timer);
				clearInterval(interval);
			}
		};
	}
	(function bootstrap() {
		"use strict";
		window[KEY]?.destroy();
		const records = new Map();
		const style = document.createElement("style");
		style.textContent = STYLE_TEXT;
		document.head.appendChild(style);
		const scanner = createScanner(records);
		window[KEY] = { destroy() {
			scanner.destroy();
			records.forEach((r) => r.cleanup());
			records.clear();
			style.remove();
			delete window[KEY];
		} };
		scanner.scan();
	})();
})();
