window.__ModuleLoader__.load({
  id: '@local/question-answer-boxes',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useRef } = React;
    const createPortal = ReactDOM && typeof ReactDOM.createPortal === 'function' ? ReactDOM.createPortal : null;

    const NS = 'questionAnswerBoxes';
    const MIN_QUESTIONS = 2;
    const STORAGE_PREFIX = 'dsh.question-answer-boxes.v1:';
    const MAX_QUESTIONS = 40;
    const SUBMIT_SETTLE_MS = 1500;

    const COPY = {
      zh: {
        heading: '问题回答',
        detected: '已识别 {n} 个问题',
        detectedInline: '已识别 {n} 个问题 · 回答框在每题下方',
        placeholder: '输入你对 {label} 的回答…',
        placeholderInline: '写下你的回答…',
        answerFor: '{label} 的回答',
        send: '发送回答',
        clear: '清空',
        confirmClear: '确认清空？',
        filled: '已填 {n}/{total} 题',
        draftSaved: '草稿自动保存在本机',
        notSaved: '浏览器存储不可用：回答只保留在当前页面，刷新会丢失。',
        pending: '正在提交回答…',
        composerBusy: '主输入框正在处理中，稍后再发送。',
        commandMode: '主输入框正在使用斜杠命令，请先退出命令模式。',
        chipsBlocked: '主输入框里有引用或附件，请先清空后再发送。',
        draftExists: '主输入框已有内容，请先清空主输入框，再发送这里的回答。',
        sendFailed: '提交未完成：回答仍保留在下面，主输入框里也还有草稿。请在主输入框重新发送，或清空主输入框后再试。',
        sendFailedShort: '提交未完成：回答已保留，请查看主输入框。',
        sent: '回答已提交，等待 AI 回复',
        questionNumber: '问题 {n}',
        truncated: '仅显示前 {n} 题',
      },
      en: {
        heading: 'Answer these questions',
        detected: '{n} questions detected',
        detectedInline: '{n} questions detected · answer boxes are below each question',
        placeholder: 'Type your answer to {label}…',
        placeholderInline: 'Write your answer…',
        answerFor: 'Answer for {label}',
        send: 'Send answers',
        clear: 'Clear',
        confirmClear: 'Confirm clear?',
        filled: '{n}/{total} answered',
        draftSaved: 'Draft saved in this browser',
        notSaved: 'Browser storage is unavailable. Answers stay only on this page and will be lost on reload.',
        pending: 'Submitting answers…',
        composerBusy: 'The main composer is busy. Try again shortly.',
        commandMode: 'The main composer is using a slash command. Exit command mode first.',
        chipsBlocked: 'The main composer contains references or attachments. Clear it before sending.',
        draftExists: 'The main composer already has content. Clear the main composer before sending these answers.',
        sendFailed: 'Submission did not finish. Your answers are still here and a draft is also in the main composer. Resend it there, or clear the main composer and try here again.',
        sendFailedShort: 'Submission did not finish. Your answer is kept; check the main composer.',
        sent: 'Answers submitted — waiting for the AI reply',
        questionNumber: 'Question {n}',
        truncated: 'Showing the first {n} questions only',
      },
    };

    const NUM_SOURCE = '(?:[0-9０-９]+|[一二三四五六七八九十百零两]+)';
    const EXPLICIT_PATTERNS = [
      new RegExp('^((?:问题|提问|题目|题)\\s*' + NUM_SOURCE + '\\s*(?:[（(][^）)\\n]{1,16}[）)])?)(\\s*[：:、.．\\-—–]\\s*|\\s+|$)(.*)$', 'u'),
      new RegExp('^(第\\s*' + NUM_SOURCE + '\\s*(?:个?问题|道?题|题|问)\\s*(?:[（(][^）)\\n]{1,16}[）)])?)(\\s*[：:、.．\\-—–]\\s*|\\s+|$)(.*)$', 'u'),
      new RegExp('^((?:Q|Question)\\s*[0-9]+\\s*(?:[（(][^）)\\n]{1,16}[）)])?)(\\s*[：:.．、\\-—–)）]\\s*|\\s+|$)(.*)$', 'iu'),
    ];

    const QUESTION_BOX_CSS = `
.qab-root,.qab-root *{box-sizing:border-box}
.qab-root{margin:14px 0 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);overflow:hidden;font:inherit;font-size:13px;line-height:1.5;container-type:inline-size}
.qab-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}
.qab-headicon{flex:none;width:18px;height:18px;color:var(--dsw-alias-brand-primary)}
.qab-heading{margin:0;padding:0;font-size:13px;font-weight:700;line-height:1.5;letter-spacing:.01em}
.qab-detected{margin-left:auto;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.qab-list{display:flex;flex-direction:column}
.qab-row{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:4px 14px;align-items:start;padding:11px 14px;border-top:1px dashed var(--dsw-alias-border-l1)}
.qab-row:first-child{border-top:0}
.qab-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding-top:4px;cursor:pointer}
.qab-badge{display:inline-flex;align-items:center;padding:2px 7px;max-width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);font-size:12px;font-weight:700;line-height:1.5;white-space:nowrap}
.qab-qtitle{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-width:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;word-break:break-word}
.qab-input{display:block;width:100%;min-height:92px;max-height:60vh;height:auto;resize:vertical;margin:0;padding:9px 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13.5px;line-height:1.6;outline:none}
.qab-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75}
.qab-input:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:1px solid var(--dsw-alias-brand-primary);outline-offset:0;box-shadow:0 0 0 3px var(--dsw-alias-bg-layer-2)}
.qab-input:read-only{opacity:.6;cursor:default}
.qab-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 14px;border-top:1px solid var(--dsw-alias-border-l1)}
.qab-status{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.qab-sep{opacity:.5}
.qab-sent{color:var(--dsw-alias-state-success-primary);font-weight:650}
.qab-actions{display:flex;align-items:center;gap:8px;margin-left:auto}
.qab-btn{display:inline-flex;align-items:center;justify-content:center;appearance:none;margin:0;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;font-weight:600;line-height:1.45;white-space:nowrap;cursor:pointer}
.qab-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}
.qab-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.qab-btn:disabled{opacity:.4;cursor:default}
.qab-btn.qab-send{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.qab-btn.qab-send:hover:not(:disabled){opacity:.9}
.qab-hint{flex-basis:100%;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-state-warn-primary)}
.qab-hint:empty{display:none}
.qab-inline-host{display:flow-root}
.qab-inline{margin:16px 0 20px;border:0;border-radius:0;background:transparent;overflow:visible}
.qab-inline .qab-row-bare{display:block;padding:0;border:0}
.qab-inline .qab-input{min-height:clamp(64px,9vh,130px);font-size:14px;padding:11px 13px;border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.qab-inline-note{margin-top:6px;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-warn-primary)}
.qab-summary{margin:8px 0 2px;border:0;border-radius:0;background:transparent;overflow:visible;container-type:normal}
.qab-summary .qab-foot{border-top:0;padding:0}
@container (max-width:620px){
  .qab-row{grid-template-columns:minmax(0,1fr);gap:6px}
  .qab-question{padding-top:0}
  .qab-actions{margin-left:0}
  .qab-foot{gap:8px}
}
`;

    function translate(t, key, vars) {
      let text;
      try {
        text = typeof t === 'function' ? t(key) : undefined;
      } catch (error) {
        text = undefined;
      }
      if (typeof text !== 'string' || text === '') text = COPY.zh[key] || key;
      if (vars) {
        Object.keys(vars).forEach(function (name) {
          text = text.split('{' + name + '}').join(String(vars[name]));
        });
      }
      return text;
    }

    function cleanLine(line) {
      let text = String(line).trim();
      for (let round = 0; round < 3; round++) {
        const before = text;
        text = text.replace(/^>\s?/, '').trim();
        text = text.replace(/^#{1,6}\s*/, '').trim();
        if (text === before) break;
      }
      text = text.replace(/^[-*+•]\s+/, '');
      text = text.replace(/[*`]/g, '');
      text = text.replace(/\s+#+\s*$/, '');
      return text.trim();
    }

    function stripLeadingQuote(line) {
      return String(line).replace(/^(?:\s{0,3}>\s?)+/, '');
    }

    function toAsciiDigits(text) {
      return String(text).replace(/[０-９]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
      });
    }

    function digitsOfLabel(label) {
      const match = String(label || '').match(/[0-9０-９]+/);
      return match ? toAsciiDigits(match[0]) : null;
    }

    function cleanTitle(text) {
      return String(text || '')
        .replace(/\s+/g, ' ')
        .replace(/[\s⭐★☆]+$/u, '')
        .replace(/^[\s：:、.\-—–]+/, '')
        .trim();
    }

    function hasQuestionLikeCue(text) {
      return /[?？]/u.test(text)
        || /(什么|为什么|为何|如何|怎么|怎样|是否|能否|可否|哪些|哪个|哪一|多少|区别|原理|流程|吗)/u.test(text);
    }

    function matchExplicitQuestion(line, wasHeading) {
      for (let i = 0; i < EXPLICIT_PATTERNS.length; i++) {
        const match = line.match(EXPLICIT_PATTERNS[i]);
        if (match) {
          const label = match[1].replace(/\s+/g, ' ').trim();
          const separator = match[2] || '';
          const title = cleanTitle(match[3] || '');
          const hasDelimiter = /[：:、.．\-—–)）]/.test(separator);
          const isQuestionLike = hasQuestionLikeCue(title);
          if (!(wasHeading || hasDelimiter || title === '' || isQuestionLike)) continue;
          const referencesAnotherQuestion = /^(?:问题|提问|题目|题|Q|Question)\s*(?:[0-9０-９]+|[一二三四五六七八九十百零两]+)/iu.test(title);
          if (referencesAnotherQuestion && /^[、,，]$/.test(separator.trim())) continue;
          return {
            label: label,
            title: title,
            number: digitsOfLabel(label),
            questionLike: isQuestionLike,
          };
        }
      }
      return null;
    }

    function markSequentialQuestions(candidates) {
      let start = 0;
      while (start < candidates.length) {
        const style = candidates[start].style;
        let end = start + 1;
        while (end < candidates.length && candidates[end].style === style) end++;
        const run = [];
        for (let i = start; i < end; i++) {
          const candidate = candidates[i];
          const number = candidate.number !== null ? Number(candidate.number) : NaN;
          if (number === 1) {
            run.length = 0;
            run.push(candidate);
          } else if (run.length > 0 && number === Number(run[run.length - 1].number) + 1) {
            run.push(candidate);
          } else {
            run.length = 0;
          }
          if (run.length >= 2) {
            for (let j = 0; j < run.length; j++) run[j].sequenceMember = true;
          }
        }
        start = end;
      }
    }

    function matchNumberedQuestion(line) {
      const match = line.match(/^(?:\((\d+)\)|（(\d+)）|(\d+)[.、)）．])\s*(.+)$/u);
      if (!match) return null;
      const title = cleanTitle(match[4]);
      if (!title || !/[?？]/.test(title)) return null;
      const number = match[1] || match[2] || match[3];
      return { label: null, title: title, number: toAsciiDigits(number) };
    }

    const META_SECTION_PATTERN = /(规则|说明|原因|实现|修改|优化|总结|功能|变更|调整|方案|思路|分析|结论|注意|备注|接口|文件|测试)/u;

    function isContextLabelLine(line, wasHeading, unquoted) {
      if (wasHeading) return true;
      if (/^\*\*[^*\n]{1,40}\*\*[：:]?\s*$/.test(unquoted.trim())) return true;
      return line.length <= 32 && /[：:]$/.test(line);
    }

    function extractQuestions(rawText) {
      const lines = String(rawText || '').split(/\r?\n/);
      const explicit = [];
      const numbered = [];
      let inFence = false;
      let sectionIsMeta = false;
      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const unquoted = stripLeadingQuote(raw);
        if (/^\s{0,3}(```|~~~)/.test(unquoted)) {
          inFence = !inFence;
          continue;
        }
        if (inFence) continue;
        const line = cleanLine(raw);
        if (!line) continue;
        const wasHeading = /^\s{0,3}#{1,6}\s+/.test(unquoted);
        const wasBullet = /^\s{0,3}[-*+•]\s+/.test(unquoted);
        const explicitHit = matchExplicitQuestion(line, wasHeading);
        if (explicitHit) {
          explicit.push({
            label: explicitHit.label,
            title: explicitHit.title,
            number: explicitHit.number,
            heading: line,
            pos: i,
            kind: 'explicit',
            style: wasHeading ? 'heading' : (wasBullet ? 'bullet' : 'plain'),
            questionLike: explicitHit.questionLike,
            metaContext: sectionIsMeta && !wasHeading,
            sequenceMember: false,
          });
        }
        const numberedHit = matchNumberedQuestion(line);
        if (numberedHit) {
          numbered.push({ label: numberedHit.label, title: numberedHit.title, number: numberedHit.number, heading: line, pos: i, kind: 'numbered' });
        }
        if (!explicitHit && !numberedHit && isContextLabelLine(line, wasHeading, unquoted)) {
          sectionIsMeta = META_SECTION_PATTERN.test(line);
        }
      }
      markSequentialQuestions(explicit);
      const eligibleExplicit = explicit.filter(function (candidate) {
        if (candidate.style === 'heading' || candidate.questionLike) return true;
        return candidate.sequenceMember && !candidate.metaContext;
      });
      let list = [];
      if (eligibleExplicit.length >= MIN_QUESTIONS) list = eligibleExplicit;
      else if (numbered.length >= MIN_QUESTIONS) {
        const chosen = new Map();
        const pool = eligibleExplicit.concat(numbered).sort(function (left, right) { return left.pos - right.pos; });
        for (let i = 0; i < pool.length; i++) {
          const candidate = pool[i];
          const key = candidate.number !== null ? 'n:' + candidate.number : 'l:' + candidate.label;
          const previous = chosen.get(key);
          if (previous === undefined) chosen.set(key, candidate);
          else if (previous.kind !== 'numbered' && candidate.kind === 'numbered') chosen.set(key, candidate);
        }
        list = Array.from(chosen.values()).sort(function (left, right) { return left.pos - right.pos; });
      }
      const truncated = list.length > MAX_QUESTIONS;
      const result = list.slice(0, MAX_QUESTIONS).map(function (question, index) {
        return { label: question.label, number: question.number, title: question.title, heading: question.heading || '', index: index };
      });
      Object.defineProperty(result, 'truncated', { value: truncated, enumerable: false });
      return result;
    }

    function assistantTextFromBlocks(blocks) {
      if (!Array.isArray(blocks)) return '';
      const pieces = [];
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        if (block && block.kind === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
          pieces.push(block.text);
        }
      }
      return pieces.join('\n');
    }

    function getAssistantText(snapshot, turnNumber) {
      if (!snapshot || !snapshot.locations || !snapshot.nodes) return '';
      let keys;
      try {
        keys = snapshot.locations.getTurn(turnNumber);
      } catch (error) {
        return '';
      }
      if (!keys || !keys.length) return '';
      let fallback = '';
      for (let i = keys.length - 1; i >= 0; i--) {
        let node;
        try {
          node = snapshot.nodes.get(keys[i]);
        } catch (error) {
          node = undefined;
        }
        if (!node) continue;
        if (node.kind === 'turn-tail' && node.data && Object.prototype.hasOwnProperty.call(node.data, 'closing')) {
          const closing = node.data.closing;
          if (!closing) return '';
          return assistantTextFromBlocks(closing.blocks);
        }
        if (!fallback && node.kind === 'assistant-step' && node.data) {
          const text = assistantTextFromBlocks(node.data.blocks);
          if (text !== '') fallback = text;
        }
      }
      return fallback;
    }

    const latestQualifiedTurnCache = new WeakMap();

    function latestQualifiedTurn(snapshot) {
      if (!snapshot || typeof snapshot !== 'object') return -1;
      if (latestQualifiedTurnCache.has(snapshot)) return latestQualifiedTurnCache.get(snapshot);
      let result = -1;
      const timeline = snapshot.timeline;
      if (timeline && Array.isArray(timeline.turnOrder)) {
        for (let i = timeline.turnOrder.length - 1; i >= 0; i--) {
          const turnNumber = timeline.turnOrder[i];
          const text = getAssistantText(snapshot, turnNumber);
          if (text && extractQuestions(text).length >= MIN_QUESTIONS) {
            result = turnNumber;
            break;
          }
        }
      }
      latestQualifiedTurnCache.set(snapshot, result);
      return result;
    }

    function normalizeDomText(value) {
      return String(value || '')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function findInlineAnchorPlan(documentObj, turnNumber, questions) {
      if (!documentObj || typeof documentObj.querySelectorAll !== 'function') return null;
      if (!questions || questions.length === 0) return null;
      const expected = [];
      for (let i = 0; i < questions.length; i++) {
        const text = normalizeDomText(questions[i].heading);
        if (text === '') return null;
        expected.push(text);
      }
      let wrappers;
      try {
        wrappers = documentObj.querySelectorAll(
          '[data-chat-flow-kind="assistant-step"][data-chat-turn="' + String(turnNumber) + '"]'
        );
      } catch (error) {
        return null;
      }
      if (!wrappers || !wrappers.length) return null;
      for (let wi = wrappers.length - 1; wi >= 0; wi--) {
        const wrapper = wrappers[wi];
        if (!wrapper || typeof wrapper.querySelectorAll !== 'function') continue;
        const headingEls = Array.from(wrapper.querySelectorAll('h1,h2,h3,h4,h5,h6'));
        const found = [];
        let cursor = 0;
        let matched = true;
        for (let qi = 0; qi < expected.length; qi++) {
          let at = -1;
          for (let hi = cursor; hi < headingEls.length; hi++) {
            if (normalizeDomText(headingEls[hi].textContent) === expected[qi]) {
              at = hi;
              break;
            }
          }
          if (at === -1) {
            matched = false;
            break;
          }
          found.push(headingEls[at]);
          cursor = at + 1;
        }
        if (matched) return { kind: 'heading', wrapper: wrapper, headings: found };
      }
      return null;
    }

    function findNumberedListAnchorPlan(documentObj, turnNumber, questions) {
      if (!documentObj || typeof documentObj.querySelectorAll !== 'function') return null;
      if (!questions || questions.length === 0) return null;
      const expected = [];
      for (let i = 0; i < questions.length; i++) {
        const text = normalizeDomText(questions[i].title);
        if (text === '') return null;
        expected.push(text);
      }
      let wrappers;
      try {
        wrappers = documentObj.querySelectorAll(
          '[data-chat-flow-kind="assistant-step"][data-chat-turn="' + String(turnNumber) + '"]'
        );
      } catch (error) {
        return null;
      }
      if (!wrappers || !wrappers.length) return null;
      for (let wi = wrappers.length - 1; wi >= 0; wi--) {
        const wrapper = wrappers[wi];
        if (!wrapper || typeof wrapper.querySelectorAll !== 'function') continue;
        const items = Array.from(wrapper.querySelectorAll('li'));
        const found = [];
        let cursor = 0;
        let matched = true;
        for (let qi = 0; qi < expected.length; qi++) {
          let at = -1;
          for (let li = cursor; li < items.length; li++) {
            const text = normalizeDomText(items[li].textContent);
            if (text === expected[qi] || text.indexOf(expected[qi] + ' ') === 0) {
              at = li;
              break;
            }
          }
          if (at === -1) {
            matched = false;
            break;
          }
          found.push(items[at]);
          cursor = at + 1;
        }
        if (matched) {
          const sameList = found.every(function (item) {
            return item.parentNode === found[0].parentNode;
          });
          if (sameList) return { kind: 'list', wrapper: wrapper, items: found };
        }
      }
      return null;
    }

    function isClosingInstructionText(value) {
      const text = normalizeDomText(value);
      if (!text || text.length > 160) return false;
      if (/(?:现在)?请?(?:先)?回答第\s*\d+\s*题/u.test(text)) return true;
      if (/^现在(?:请|开始)/u.test(text) && /(回答|作答|答题)/u.test(text)) return true;
      if (/(回答|作答)(完|后).{0,30}(评分|点评|打分)/u.test(text)) return true;
      if (/^(?:now\s+)?(?:please\s+)?(?:start\s+)?(?:answering|answer|respond)/i.test(text)) return true;
      return false;
    }

    function findLastQuestionBoundary(lastHeading) {
      if (!lastHeading) return null;
      const lastTag = String(lastHeading.tagName || '').toLowerCase();
      const lastHeadingLevel = /^h([1-6])$/.test(lastTag) ? Number(lastTag.charAt(1)) : 6;
      let node = lastHeading.nextElementSibling || lastHeading.nextSibling;
      while (node) {
        if (node.nodeType === 1) {
          const tag = String(node.tagName || '').toLowerCase();
          if (tag === 'hr') {
            const following = node.nextElementSibling || node.nextSibling;
            if (!following || isClosingInstructionText(following.textContent)) return node;
          }
          if (/^h[1-6]$/.test(tag)) {
            if (Number(tag.charAt(1)) <= lastHeadingLevel) return node;
          } else if (isClosingInstructionText(node.textContent)) {
            return node;
          }
        }
        node = node.nextElementSibling || node.nextSibling;
      }
      return null;
    }

    function contentText(content) {
      if (!Array.isArray(content)) return '';
      const pieces = [];
      for (let i = 0; i < content.length; i++) {
        const block = content[i];
        if (typeof block === 'string') pieces.push(block);
        else if (block && typeof block.text === 'string' && (block.kind === 'text' || block.type === 'text' || block.type === undefined)) {
          pieces.push(block.text);
        }
      }
      return pieces.join('\n');
    }

    function userMessageRecord(node) {
      const data = node.data || {};
      const id = data.messageId || data.id || (node.anchorSeq !== undefined ? node.anchorSeq : (node.key || ''));
      return {
        seq: typeof node.anchorSeq === 'number' ? node.anchorSeq : -1,
        id: String(id),
        text: contentText(data.content),
      };
    }

    function collectUserMessages(snapshot) {
      if (!snapshot || !snapshot.nodes) return [];
      const messages = [];
      function pushNode(node) {
        if (node && (node.kind === 'user' || node.kind === 'steering')) messages.push(userMessageRecord(node));
      }
      if (Array.isArray(snapshot.order) && typeof snapshot.nodes.get === 'function') {
        for (let i = 0; i < snapshot.order.length; i++) {
          let node;
          try { node = snapshot.nodes.get(snapshot.order[i]); } catch (error) { node = undefined; }
          pushNode(node);
        }
      }
      if (messages.length === 0 && typeof snapshot.nodes.values === 'function') {
        const values = snapshot.nodes.values().slice().sort(function (left, right) {
          return (left.anchorSeq || 0) - (right.anchorSeq || 0);
        });
        for (let i = 0; i < values.length; i++) pushNode(values[i]);
      }
      return messages;
    }

    function userMessageLedger(snapshot) {
      return JSON.stringify(collectUserMessages(snapshot).map(function (message) {
        return [message.seq, message.id, message.text];
      }));
    }

    function parseUserMessageLedger(ledger) {
      try {
        return JSON.parse(ledger).map(function (row) {
          return { seq: row[0], id: row[1], text: row[2] };
        });
      } catch (error) {
        return [];
      }
    }

    function latestUserMessageStamp(snapshot) {
      const messages = collectUserMessages(snapshot);
      if (messages.length === 0) return '';
      const last = messages[messages.length - 1];
      return last.id + '\u0000' + last.text;
    }

    function hasAcceptedAttemptMessage(messages, attempt) {
      if (!attempt || !Array.isArray(messages)) return false;
      const target = normalizeDomText(attempt.message);
      for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        if (typeof message.seq === 'number' && typeof attempt.baselineSeq === 'number' && message.seq <= attempt.baselineSeq) continue;
        if (attempt.baselineId && message.id === attempt.baselineId) continue;
        if (normalizeDomText(message.text) === target) return true;
      }
      return false;
    }

    function queueContainsAttemptMessage(queue, attempt) {
      if (!attempt || !Array.isArray(queue)) return false;
      const target = normalizeDomText(attempt.message);
      const baselineIds = Array.isArray(attempt.baselineQueueIds) ? attempt.baselineQueueIds : [];
      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        if (!item) continue;
        const itemId = String(item.id || '');
        if (itemId && baselineIds.indexOf(itemId) !== -1) continue;
        const content = item.content || (item.data && item.data.content);
        if (normalizeDomText(contentText(content)) === target) return true;
      }
      return false;
    }

    function questionLabel(question, t) {
      if (question.label) return question.label;
      const number = question.number === null || question.number === undefined ? question.index + 1 : question.number;
      return translate(t, 'questionNumber', { n: number });
    }

    function buildAnswerMessage(questions, answers, t) {
      const parts = [];
      for (let i = 0; i < questions.length; i++) {
        const answer = String(answers[i] || '').trim();
        if (answer === '') continue;
        parts.push(questionLabel(questions[i], t) + '：' + answer);
      }
      return parts.join('\n\n');
    }

    function hashString(text) {
      let hash = 2166136261;
      for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(36);
    }

    function emptyAnswers(count) {
      const next = [];
      for (let i = 0; i < count; i++) next.push('');
      return next;
    }

    function normalizeAttempt(value) {
      if (!value || typeof value !== 'object' || typeof value.message !== 'string' || value.message.trim() === '') return null;
      return {
        message: value.message,
        baselineSeq: typeof value.baselineSeq === 'number' && isFinite(value.baselineSeq) ? value.baselineSeq : -1,
        baselineId: typeof value.baselineId === 'string' ? value.baselineId : '',
        baselineQueueIds: Array.isArray(value.baselineQueueIds) ? value.baselineQueueIds.map(String) : [],
        startedAt: typeof value.startedAt === 'number' && isFinite(value.startedAt) ? value.startedAt : 0,
        state: value.state === 'failed' ? 'failed' : 'pending',
      };
    }

    function readSavedDraft(storageKey, count) {
      const fallback = { answers: emptyAnswers(count), attempt: null };
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        const saved = parsed && Array.isArray(parsed.answers) ? parsed.answers : null;
        const next = [];
        for (let i = 0; i < count; i++) next.push(saved && typeof saved[i] === 'string' ? saved[i] : '');
        return { answers: next, attempt: normalizeAttempt(parsed && parsed.attempt) };
      } catch (error) {
        return fallback;
      }
    }

    function writeSavedDraft(storageKey, answers, attempt) {
      const hasText = answers.some(function (value) { return value.trim() !== ''; });
      if (hasText || attempt) {
        window.localStorage.setItem(storageKey, JSON.stringify({ answers: answers, attempt: attempt }));
      } else {
        window.localStorage.removeItem(storageKey);
      }
    }

    function QuestionIcon() {
      return h('svg', {
        className: 'qab-headicon',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M20.5 11.5a7.8 7.8 0 0 1-7.8 7.8H7.2L3.5 22v-4.4a7.8 7.8 0 1 1 17-6.1Z' }),
      h('path', { d: 'M9.4 9.2a2.65 2.65 0 1 1 4.05 2.28c-.9.52-1.4 1.02-1.4 2.02' }),
      h('circle', { cx: 12.05, cy: 16.75, r: 1, fill: 'currentColor', stroke: 'none' }));
    }

    function QuestionRow(props) {
      const question = props.question;
      const index = props.index;
      const inputId = 'qab-input-' + props.turnNumber + '-' + index;
      const displayLabel = questionLabel(question, props.t);
      const bare = props.bare === true;
      const rows = 2;
      const placeholder = bare
        ? translate(props.t, 'placeholderInline')
        : translate(props.t, 'placeholder', { label: displayLabel });
      const textarea = h('textarea', {
        id: inputId,
        className: 'qab-input' + (bare ? ' qab-input-bare' : ''),
        rows: rows,
        value: props.value,
        placeholder: placeholder,
        'aria-label': (displayLabel + (question.title ? ' ' + question.title : '')).trim(),
        spellCheck: false,
        readOnly: props.readOnly === true,
        onChange: function (event) { props.onChange(index, event.target.value); },
        onKeyDown: function (event) {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            props.onSubmit();
          }
        },
      });
      if (bare) {
        return h('div', { className: 'qab-row qab-row-bare' },
          textarea,
          props.note
            ? h('div', { className: 'qab-inline-note', role: 'status', 'aria-live': 'polite' }, props.note)
            : null);
      }
      const title = question.title
        ? h('span', { className: 'qab-qtitle', title: question.title }, question.title)
        : null;
      return h('div', { className: 'qab-row' },
        h('label', { className: 'qab-question', htmlFor: inputId },
          h('span', { className: 'qab-badge' }, displayLabel),
          title),
        textarea);
    }

    function QuestionAnswerBoxesInner(props) {
      const questions = props.questions;
      const t = props.t;
      const inputState = props.useInput(function (state) { return state; });
      const messageLedger = props.useChat(function (snapshot) { return userMessageLedger(snapshot); });
      const userMessages = parseUserMessageLedger(messageLedger);
      const draftText = inputState && typeof inputState.draft === 'string' ? inputState.draft : '';
      const phase = inputState && inputState.phase ? inputState.phase : 'plain';
      const occurrences = inputState && Array.isArray(inputState.occurrences) ? inputState.occurrences.length : 0;
      const attachments = inputState && Array.isArray(inputState.attachmentIds) ? inputState.attachmentIds.length : 0;
      const total = questions.length;
      const truncated = questions.truncated === true;
      const storageKey = STORAGE_PREFIX + String(props.sessionId || '') + ':' + String(props.turn.turn) + ':' + hashString(props.rawText || '');
      const initialSavedRef = useRef(null);
      if (initialSavedRef.current === null) initialSavedRef.current = readSavedDraft(storageKey, total);
      const initialSaved = initialSavedRef.current;
      const [answers, setAnswers] = useState(initialSaved.answers);
      const [attempt, setAttempt] = useState(initialSaved.attempt);
      const [submitState, setSubmitState] = useState(initialSaved.attempt ? initialSaved.attempt.state : 'idle');
      const [storageOk, setStorageOk] = useState(true);
      const [confirmClear, setConfirmClear] = useState(false);
      const acceptedNow = attempt ? hasAcceptedAttemptMessage(userMessages, attempt) : false;
      const queuedNow = attempt ? queueContainsAttemptMessage(inputState && inputState.queue, attempt) : false;
      const [layout, setLayout] = useState(function () {
        return { status: 'pending', hosts: [] };
      });

      useEffect(function () {
        if (typeof document === 'undefined') return undefined;
        let cancelled = false;
        let hosts = [];
        let observer = null;
        let scheduled = false;

        function removeHosts() {
          for (let i = 0; i < hosts.length; i++) {
            if (hosts[i].parentNode) hosts[i].parentNode.removeChild(hosts[i]);
          }
          hosts = [];
        }

        function place() {
          if (cancelled) return;
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          removeHosts();
          if (typeof createPortal !== 'function') {
            setLayout({ status: 'fallback', hosts: [] });
            return;
          }
          const plan = findInlineAnchorPlan(document, props.turn.turn, questions)
            || findNumberedListAnchorPlan(document, props.turn.turn, questions);
          if (!plan) {
            setLayout({ status: 'fallback', hosts: [] });
            return;
          }
          const boundaries = [];
          let possible = true;
          if (plan.kind === 'list') {
            for (let i = 0; i < questions.length; i++) {
              if (!plan.items[i].parentNode) possible = false;
            }
          } else {
            for (let i = 0; i < questions.length; i++) {
              if (!plan.headings[i].parentNode) possible = false;
              if (i + 1 < questions.length) {
                if (!plan.headings[i + 1].parentNode) possible = false;
                boundaries.push(plan.headings[i + 1]);
              } else {
                const tailBoundary = findLastQuestionBoundary(plan.headings[i]);
                if (tailBoundary && !tailBoundary.parentNode) possible = false;
                boundaries.push(tailBoundary);
              }
            }
          }
          if (!possible) {
            setLayout({ status: 'fallback', hosts: [] });
            return;
          }
          const nextHosts = [];
          for (let i = 0; i < questions.length; i++) {
            const host = document.createElement('div');
            host.className = 'qab-inline-host';
            host.setAttribute('data-qab-inline-host', String(i));
            host.setAttribute('data-qab-turn', String(props.turn.turn));
            if (plan.kind === 'list') {
              plan.items[i].appendChild(host);
            } else {
              const boundary = boundaries[i];
              if (boundary) {
                boundary.parentNode.insertBefore(host, boundary);
              } else {
                plan.headings[i].parentNode.appendChild(host);
              }
            }
            nextHosts.push(host);
          }
          hosts = nextHosts;
          setLayout({ status: 'inline', hosts: hosts.slice() });
          if (typeof MutationObserver === 'function') {
            observer = new MutationObserver(function () {
              if (cancelled || scheduled) return;
              let connected = hosts.length > 0;
              for (let i = 0; i < hosts.length; i++) {
                if (!hosts[i].isConnected) {
                  connected = false;
                  break;
                }
              }
              if (connected) return;
              scheduled = true;
              window.setTimeout(function () {
                scheduled = false;
                if (!cancelled) place();
              }, 0);
            });
            const targets = new Set();
            const addAncestorChain = function (start) {
              let current = start;
              while (current && current.parentNode) {
                targets.add(current.parentNode);
                current = current.parentNode;
              }
            };
            addAncestorChain(plan.wrapper);
            for (let i = 0; i < hosts.length; i++) {
              if (hosts[i].parentNode) addAncestorChain(hosts[i].parentNode);
            }
            targets.forEach(function (target) {
              observer.observe(target, { childList: true });
            });
          }
        }

        place();
        return function () {
          cancelled = true;
          if (observer) observer.disconnect();
          removeHosts();
        };
      }, [props.turn.turn, questions]);

      useEffect(function () {
        try {
          writeSavedDraft(storageKey, answers, attempt);
          setStorageOk(true);
        } catch (error) {
          setStorageOk(false);
        }
      }, [answers, attempt, storageKey]);

      useEffect(function () {
        if (!confirmClear) return undefined;
        const timer = window.setTimeout(function () { setConfirmClear(false); }, 4000);
        return function () { window.clearTimeout(timer); };
      }, [confirmClear]);

      useEffect(function () {
        if (!attempt || !acceptedNow) return;
        setAttempt(null);
        setAnswers(emptyAnswers(total));
        setSubmitState('sent');
        setConfirmClear(false);
      }, [acceptedNow, attempt, total]);

      useEffect(function () {
        if (!attempt || attempt.state !== 'pending' || acceptedNow) return undefined;
        if (phase !== 'plain' || queuedNow) return undefined;
        const timer = window.setTimeout(function () {
          setAttempt(function (previous) {
            if (!previous || previous.state !== 'pending' || previous.startedAt !== attempt.startedAt) return previous;
            return Object.assign({}, previous, { state: 'failed' });
          });
          setSubmitState(function (previous) {
            if (previous !== 'pending') return previous;
            return 'failed';
          });
        }, SUBMIT_SETTLE_MS);
        return function () { window.clearTimeout(timer); };
      }, [attempt, phase, queuedNow, acceptedNow]);

      function updateAnswer(index, value) {
        if (submitState === 'pending') return;
        setAnswers(function (previous) {
          const next = previous.slice();
          next[index] = value;
          return next;
        });
        if (confirmClear) setConfirmClear(false);
        if (submitState === 'failed') {
          setAttempt(null);
          setSubmitState('idle');
        } else if (submitState === 'sent') {
          setSubmitState('idle');
        }
      }

      const filled = answers.reduce(function (count, value) { return count + (value.trim() === '' ? 0 : 1); }, 0);
      const hasAnyAnswer = answers.some(function (value) { return value !== ''; });
      const composerBusy = phase !== 'plain';
      const chipsBlocked = occurrences > 0 || attachments > 0;
      const hasDraft = draftText.trim() !== '';
      const canSend = filled > 0 && !composerBusy && !chipsBlocked && !hasDraft && submitState !== 'pending';

      const hints = [];
      if (submitState === 'failed') hints.push(translate(t, 'sendFailed'));
      else if (chipsBlocked) hints.push(translate(t, 'chipsBlocked'));
      else if (phase === 'claimed') hints.push(translate(t, 'commandMode'));
      else if (composerBusy) hints.push(translate(t, 'composerBusy'));
      else if (hasDraft) hints.push(translate(t, 'draftExists'));
      if (truncated) hints.push(translate(t, 'truncated', { n: total }));
      const hint = hints.join(' ');

      function clearAnswers() {
        if (!hasAnyAnswer || submitState === 'pending') return;
        if (!confirmClear) {
          setConfirmClear(true);
          return;
        }
        setConfirmClear(false);
        setAttempt(null);
        setAnswers(emptyAnswers(total));
        setSubmitState('idle');
      }

      function sendAnswers() {
        if (!canSend) return;
        const message = buildAnswerMessage(questions, answers, t);
        if (message === '') return;
        const baseline = userMessages.length > 0 ? userMessages[userMessages.length - 1] : null;
        const baselineQueueIds = inputState && Array.isArray(inputState.queue)
          ? inputState.queue.map(function (item) { return item && item.id !== undefined ? String(item.id) : ''; }).filter(Boolean)
          : [];
        const nextAttempt = {
          message: message,
          baselineSeq: baseline && typeof baseline.seq === 'number' ? baseline.seq : -1,
          baselineId: baseline ? baseline.id : '',
          baselineQueueIds: baselineQueueIds,
          startedAt: Date.now(),
          state: 'pending',
        };
        setConfirmClear(false);
        setAttempt(nextAttempt);
        setSubmitState('pending');
        try {
          writeSavedDraft(storageKey, answers, nextAttempt);
        } catch (error) {
          setStorageOk(false);
        }
        props.inputActions.setDraft(message);
        props.inputActions.submit();
      }

      let status;
      if (submitState === 'sent') {
        status = h('span', { className: 'qab-sent' }, translate(t, 'sent'));
      } else if (submitState === 'pending') {
        status = h('span', null, translate(t, 'pending'));
      } else {
        status = h(React.Fragment, null,
          h('span', null, translate(t, 'filled', { n: filled, total: total })),
          h('span', { className: 'qab-sep', 'aria-hidden': true }, '·'),
          h('span', null, translate(t, storageOk ? 'draftSaved' : 'notSaved')));
      }

      const rows = questions.map(function (question, index) {
        return h(QuestionRow, {
          key: (question.label || question.number || 'q') + '|' + index,
          question: question,
          index: index,
          turnNumber: props.turn.turn,
          value: answers[index] || '',
          t: t,
          readOnly: submitState === 'pending',
          onChange: updateAnswer,
          onSubmit: sendAnswers,
        });
      });

      const headingId = 'qab-heading-' + String(props.turn.turn);
      const hintId = 'qab-hint-' + String(props.turn.turn);
      if (layout.status === 'pending') return null;
      const inlineMode = layout.status === 'inline' && layout.hosts.length === total;
      const inlineNote = submitState === 'pending'
        ? translate(t, 'pending')
        : (submitState === 'failed' ? translate(t, 'sendFailedShort') : '');
      const portalBoxes = inlineMode
        ? layout.hosts.map(function (host, index) {
          const question = questions[index];
          const displayLabel = questionLabel(question, t);
          return createPortal(
            h('div', {
              className: 'qab-root qab-inline',
              role: 'group',
              'data-qab-inline': String(index),
              'data-qab-turn': String(props.turn.turn),
              'aria-label': translate(t, 'answerFor', { label: displayLabel }),
            }, h(QuestionRow, {
              question: question,
              index: index,
              turnNumber: props.turn.turn,
              value: answers[index] || '',
              t: t,
              readOnly: submitState === 'pending',
              bare: true,
              note: inlineNote,
              onChange: updateAnswer,
              onSubmit: sendAnswers,
            })),
            host,
            'qab-portal-' + index
          );
        })
        : null;
      const hintRow = h('div', {
        className: 'qab-hint',
        id: hintId,
        'aria-live': 'polite',
      }, hint);

      const sectionProps = {
        className: 'qab-root' + (inlineMode ? ' qab-summary' : ''),
        'data-qab-root': '1',
        'data-qab-turn': String(props.turn.turn),
      };
      if (inlineMode) sectionProps['aria-label'] = translate(t, 'heading');
      else sectionProps['aria-labelledby'] = headingId;

      return h(React.Fragment, null,
        h('style', { key: 'qab-style' }, QUESTION_BOX_CSS),
        portalBoxes,
        h('section', sectionProps,
          inlineMode
            ? null
            : h('div', { className: 'qab-head' },
              h(QuestionIcon),
              h('h3', { className: 'qab-heading', id: headingId }, translate(t, 'heading')),
              h('span', { className: 'qab-detected' }, translate(t, 'detected', { n: total }))),
          inlineMode ? null : h('div', { className: 'qab-list' }, rows),
          h('div', { className: 'qab-foot' },
            h('div', { className: 'qab-status', role: 'status', 'aria-live': 'polite' }, status),
            h('div', { className: 'qab-actions' },
              h('button', {
                type: 'button',
                className: 'qab-btn',
                disabled: !hasAnyAnswer || submitState === 'pending',
                onClick: clearAnswers,
              }, translate(t, confirmClear ? 'confirmClear' : 'clear')),
              h('button', {
                type: 'button',
                className: 'qab-btn qab-send',
                disabled: !canSend,
                'aria-describedby': hint === '' ? undefined : hintId,
                onClick: sendAnswers,
              }, translate(t, 'send'))),
            hintRow)));
    }

    function QuestionAnswerBoxes(props) {
      const turnNumber = props.turn.turn;
      const rawText = props.useChat(function (snapshot) {
        return getAssistantText(snapshot, turnNumber);
      });
      const latestTurn = props.useChat(function (snapshot) {
        return latestQualifiedTurn(snapshot);
      });
      const questions = useMemo(function () {
        return extractQuestions(rawText);
      }, [rawText]);
      if (questions.length < MIN_QUESTIONS || latestTurn !== turnNumber) return null;
      const storageKey = STORAGE_PREFIX + String(props.sessionId || '') + ':' + String(props.turn.turn) + ':' + hashString(rawText || '');
      return h(QuestionAnswerBoxesInner, Object.assign({}, props, {
        key: storageKey,
        questions: questions,
        rawText: rawText,
      }));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(function () {
          return ctx.locale.register(NS, COPY);
        }, 'question-answer-boxes: dictionaries');
        ctx.slots.inject('conversation.chat.turnTail', function () {
          return ctx.slots.register({
            name: 'conversation.chat.turnTail',
            id: 'question-answer-boxes',
            order: 30,
            locale: NS,
          }, QuestionAnswerBoxes);
        });
      },
      __test: {
        extractQuestions: extractQuestions,
        getAssistantText: getAssistantText,
        findInlineAnchorPlan: findInlineAnchorPlan,
        findNumberedListAnchorPlan: findNumberedListAnchorPlan,
        findLastQuestionBoundary: findLastQuestionBoundary,
        latestUserMessageStamp: latestUserMessageStamp,
        latestQualifiedTurn: latestQualifiedTurn,
        normalizeAttempt: normalizeAttempt,
        readSavedDraft: readSavedDraft,
        writeSavedDraft: writeSavedDraft,
        collectUserMessages: collectUserMessages,
        userMessageLedger: userMessageLedger,
        parseUserMessageLedger: parseUserMessageLedger,
        hasAcceptedAttemptMessage: hasAcceptedAttemptMessage,
        queueContainsAttemptMessage: queueContainsAttemptMessage,
        buildAnswerMessage: buildAnswerMessage,
        questionLabel: questionLabel,
        hashString: hashString,
      },
    };
  },
});
