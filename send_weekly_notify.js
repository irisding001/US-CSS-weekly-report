#!/usr/bin/env node
/**
 * Send US CSS Weekly Report notification card to Feishu.
 * Usage: node send_weekly_notify.js [chat_id]
 *   If chat_id is omitted, sends to the group.
 *   If chat_id is an open_id (ou_xxx), sends to that user.
 */
const { execFile } = require('child_process');
const path = require('path');

// ── Config ──────────────────────────────────────────────────────────────────
const PROFILE        = 'us-ccs';  // appId: cli_aa99822db9b8dbd6
const IRIS_OPEN_ID   = 'ou_423989c914515582660dfef99848b0e7';
const GROUP_CHAT_ID  = 'oc_6b53fdf35d29e9203579c4fc7b70acde'; // US CSS Weekly Report 群
const REPORT_URL = 'https://irisding001.github.io/US-CSS-weekly-report/weekly_report_2026-11-13_1119.html';
const HISTORY_URL    = 'https://irisding001.github.io/US-CSS-weekly-report/';
const WEEK_RANGE = 'Nov 13 – Nov 19, 2026';

// ── lark-cli invocation (Windows-safe) ──────────────────────────────────────
const IS_WIN = process.platform === 'win32';
const LARK_CLI = IS_WIN ? process.execPath : 'lark-cli';
const LARK_PREFIX = IS_WIN
  ? [path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@futu', 'ft-lark-cli', 'scripts', 'run.js')]
  : [];

function runLark(args) {
  return new Promise((resolve, reject) => {
    execFile(LARK_CLI, [...LARK_PREFIX, ...args], { timeout: 30000 }, (err, stdout, stderr) => {
      if (err) {
        const msg = stderr || stdout || String(err);
        reject(new Error(msg));
      } else {
        resolve(stdout.trim());
      }
    });
  });
}

// ── Card payload (schema 1.0 format) ─────────────────────────────────────────
const card = {
  config: { wide_screen_mode: true },
  header: {
    title: { tag: 'plain_text', content: `US CSS Weekly Report | ${WEEK_RANGE}` },
    template: 'blue'
  },
  elements: [
    {
      tag: 'div',
      text: { tag: 'lark_md', content: '**📊 本周重点 Highlights**\n\n**业绩进度**\n· 季度 PC 1036 / 1972（52.5%），时间进度 54%，<font color="red">**落后 1.5pp**</font>\n· 季度净入资达成率 71.4%（$17.47M/$24.48M），超额完成\n· 周总 PC 164（▲+37 WoW），月度 PC 374，<font color="red">**9 人全部追赶**</font>\n\n**渠道与外呼**\n· 综合 CSAT 77.6%（▼-6.9pp 未达标），LC 79.1%、Email 50.0%\n· Phone CSAT 90.0%（▲+50pp 回升）\n· 外呼跟进量 2728（▲+487）、有效跟进 582（▲+116），全团队外呼量回升\n· 渠道工单 824（▲+11），Email 296（▲+65）为主力增量' }
    },
    { tag: 'hr' },
    {
      tag: 'div',
      text: { tag: 'lark_md', content: '完整报告含 Individual Summary、外呼排名、CSAT 趋势、不满意工单明细、本周重点工作与下周计划' }
    },
    {
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: { tag: 'plain_text', content: '查看周报 View Report' },
          type: 'primary',
          url: REPORT_URL
        },
        {
          tag: 'button',
          text: { tag: 'plain_text', content: '历史周报 History' },
          type: 'default',
          url: HISTORY_URL
        }
      ]
    }
  ]
};

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const target = process.argv[2] || GROUP_CHAT_ID;
  const cardJson = JSON.stringify(card);

  const args = [
    '--profile', PROFILE,
    'im', '+messages-send',
    '--as', 'bot',
    '--msg-type', 'interactive',
    '--content', cardJson,
  ];

  if (target.startsWith('ou_')) {
    args.push('--user-id', target);
    console.log(`Sending to user: ${target}`);
  } else {
    args.push('--chat-id', target);
    console.log(`Sending to group: ${target}`);
  }

  try {
    const result = await runLark(args);
    console.log('Sent OK:', result);
  } catch (err) {
    console.error('Send failed:', err.message);
    process.exit(1);
  }
}

main();
