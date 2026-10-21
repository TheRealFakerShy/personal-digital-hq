"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AccountError, accountRequest, accountUser, type AccountUser } from "@/lib/account-api";
import { announceAccountSession, clearAccountSession, readAccountSession, writeAccountSession } from "@/lib/account-session";
import { commentServer } from "@/lib/community-config";
import type { Locale } from "@/lib/site";

type Mode = "login" | "register" | "reset";
export function AccountAccess({ locale }: { locale: Locale }) {
  const zh = locale === "zh", [mode, setMode] = useState<Mode>("login"), [user, setUser] = useState<AccountUser | null>(null), [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [visible, setVisible] = useState(false), [checking, setChecking] = useState(false);
  const sequence = useRef(0), pending = useRef<AbortController | null>(null), form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!commentServer) return;
    const server = commentServer, requestSequence = sequence, requestController = pending;
    const restore = async () => {
      const seq = ++sequence.current; pending.current?.abort(); const controller = new AbortController(); pending.current = controller;
      let cached: AccountUser | null = null; try { cached = readAccountSession(server, localStorage); } catch { /* Blocked storage. */ }
      if (!cached) { setUser(null); setChecking(false); return; }
      setChecking(true);
      try {
        const validated = accountUser(await accountRequest(server, "session", {}, locale, controller.signal, cached.token), cached.token);
        if (!validated) throw new AccountError("expired");
        if (sequence.current === seq) setUser(validated);
      } catch (error) {
        if (sequence.current === seq) { setUser(null); if (error instanceof AccountError && error.kind === "expired") { try { clearAccountSession(localStorage); } catch { /* Blocked storage. */ } setMessage(zh ? "登录已失效，请重新登录。" : "Your session expired. Please sign in again."); } else setMessage(zh ? "暂时无法核验登录状态，请稍后重试。" : "Your session could not be checked. Try again later."); }
      } finally { if (sequence.current === seq) setChecking(false); }
    };
    void restore();
    const storageChange = (event: StorageEvent) => { if (event.key === "WALINE_USER" || event.key === null) void restore(); };
    window.addEventListener("storage", storageChange);
    return () => { requestSequence.current++; requestController.current?.abort(); window.removeEventListener("storage", storageChange); };
  }, [locale, zh]);
  function change(next: Mode) { sequence.current++; pending.current?.abort(); setBusy(false); setChecking(false); setMode(next); setMessage(""); setVisible(false); form.current?.reset(); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || !commentServer) return;
    const target = event.currentTarget, fields = new FormData(target), input = Object.fromEntries(fields.entries()), action = mode, seq = ++sequence.current, controller = new AbortController();
    pending.current?.abort(); pending.current = controller; setBusy(true); setMessage("");
    try {
      const result = await accountRequest(commentServer, action, input, locale, controller.signal);
      if (sequence.current !== seq) return;
      if (action === "login") {
        const loggedIn = accountUser(result); if (!loggedIn) throw new AccountError("rejected");
        setUser(loggedIn); let persisted = false; try { persisted = writeAccountSession(commentServer, loggedIn, localStorage); } catch { /* Blocked storage. */ }
        setBusy(false); if (persisted) announceAccountSession();
        setMessage(persisted ? zh ? "已登录，可以去文章评论区继续交流。" : "Signed in. You can now join an article discussion." : zh ? "已登录当前页面，但浏览器不允许保存状态；评论区可能需要单独登录。" : "Signed in for this page. Browser storage is unavailable; discussions may require a separate sign-in.");
      } else if (action === "register") {
        const verify = !!result && typeof result === "object" && (result as { verify?: unknown }).verify === true;
        setMode("login"); setMessage(verify ? zh ? "账户已创建。请先通过邮件确认邮箱，再回来登录。" : "Account created. Confirm your email, then return to sign in." : zh ? "账户已创建，现在可以登录。" : "Account created. You can now sign in.");
      } else setMessage(zh ? "重置请求已受理，请查看邮箱和垃圾邮件文件夹。" : "Reset request accepted. Check your inbox and spam folder.");
      target.reset(); setVisible(false);
    } catch (error) {
      if (sequence.current !== seq) return;
      const kind = error instanceof AccountError ? error.kind : "network";
      setMessage(kind === "invalid" ? zh ? "请检查邮箱和必填项；注册密码至少 12 位，两次输入需一致。" : "Check your email and required fields. New passwords need at least 12 characters and must match." : kind === "network" ? zh ? "未能连接账户服务。请稍后重试，或使用下方的服务端入口。" : "Could not reach the account service. Try again or use its account page below." : zh ? "服务未完成这次请求。请检查登录信息、邮箱验证或验证码；找回密码还需要邮件服务可用。" : "The service could not complete this request. Check credentials, email verification or your authentication code. Password reset also requires working email delivery.");
      target.querySelectorAll<HTMLInputElement>('input[name="password"],input[name="confirm"],input[name="code"]').forEach(input => { input.value = ""; });
    } finally { if (sequence.current === seq) setBusy(false); }
  }
  return <section className="account-access" aria-labelledby="account-login-title"><div className="access-intro"><p className="eyebrow">01 / {zh ? "账户" : "ACCOUNT"}</p><h2 id="account-login-title">{user ? zh ? `欢迎回来，${user.display_name || "朋友"}。` : `Welcome back, ${user.display_name || "reader"}.` : zh ? "从这里，加入交流。" : "Make room for a conversation."}</h2><p>{zh ? "用邮箱创建账户，登录后参与文章讨论。收藏、阅读位置与工具记录仍由本机管理。" : "Create an account with your email and join article discussions. Collections, reading positions and tool records remain on this device."}</p><span className="access-service">{commentServer ? zh ? "已配置账户服务" : "Account service configured" : zh ? "公网账户服务待启用" : "Public account service pending"}</span>{!commentServer ? <p className="access-availability">{zh ? "注册与登录将在账户服务启用后开放。目前可以浏览和使用本机阅读空间。" : "Registration and sign-in will open when the account service is activated. You can browse and use the local reading space now."}</p> : null}</div><div className="access-console">{checking ? <p role="status">{zh ? "正在核验登录状态…" : "Checking your session…"}</p> : null}{user ? <><p>{zh ? "已登录此浏览器" : "Signed in on this browser"}</p><strong className="access-name">{user.display_name}</strong><div className="community-actions"><Link href={`${zh ? "/zh" : ""}/life`}>{zh ? "找一篇札记聊聊" : "Find a note to discuss"} ↗</Link><button type="button" onClick={() => { sequence.current++; pending.current?.abort(); setChecking(false); setBusy(false); let cleared = false; try { cleared = clearAccountSession(localStorage); } catch { /* Blocked storage. */ } setUser(null); if (cleared) announceAccountSession(); setMessage(cleared ? zh ? "已退出此浏览器，收藏和草稿保留。" : "Signed out on this browser. Collections and drafts are kept." : zh ? "当前页面已退出。浏览器拒绝清除存储，请通过浏览器设置清除此站点数据。" : "Signed out on this page. Storage could not be cleared; remove this site's data in browser settings."); }}>{zh ? "退出此浏览器" : "Sign out here"}</button></div></> : <><div className="access-modes" aria-label={zh ? "账户操作" : "Account action"}>{(["login", "register", "reset"] as const).map(item => <button type="button" key={item} aria-pressed={mode === item} onClick={() => change(item)}>{item === "login" ? zh ? "登录" : "Sign in" : item === "register" ? zh ? "注册" : "Register" : zh ? "找回密码" : "Reset password"}</button>)}</div><form ref={form} onSubmit={submit} aria-busy={busy}><fieldset disabled={!commentServer || busy || checking}><legend className="sr-only">{mode === "register" ? zh ? "注册账户" : "Create an account" : mode === "reset" ? zh ? "找回密码" : "Reset your password" : zh ? "登录账户" : "Sign in"}</legend>{mode === "register" ? <label>{zh ? "显示名称" : "Display name"}<input name="display_name" autoComplete="nickname" maxLength={80} required /></label> : null}<label>{zh ? "邮箱" : "Email"}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>{mode !== "reset" ? <><label>{zh ? "密码" : "Password"}<input name="password" type={visible ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 12 : 1} maxLength={256} required /></label>{mode === "register" ? <label>{zh ? "再次输入密码" : "Confirm password"}<input name="confirm" type={visible ? "text" : "password"} autoComplete="new-password" minLength={12} maxLength={256} required /><small>{zh ? "至少 12 位，建议使用密码管理器。" : "At least 12 characters. A password manager can help."}</small></label> : <details><summary>{zh ? "已开启两步验证？" : "Use two-factor authentication?"}</summary><label>{zh ? "6 位验证码" : "6-digit authentication code"}<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} /></label></details>}<button className="access-show" type="button" aria-pressed={visible} onClick={() => setVisible(value => !value)}>{visible ? zh ? "隐藏密码" : "Hide password" : zh ? "显示密码" : "Show password"}</button></> : null}<button className="access-submit" type="submit">{busy ? zh ? "正在处理…" : "Working…" : mode === "login" ? zh ? "登录" : "Sign in" : mode === "register" ? zh ? "创建账户" : "Create account" : zh ? "发送重置邮件" : "Send reset email"}</button></fieldset></form><p className="access-storage">{zh ? "登录状态会保存在此浏览器。使用公共设备时，请在离开前退出。密码不会保存在本站的收藏或备份中。" : "Sign-in is kept in this browser. Sign out before leaving a shared device. Passwords are excluded from collections and backups."}</p></>}<p className="access-message" role="status">{message}</p>{commentServer ? <a href={`${commentServer}/ui/${mode === "register" ? "register" : "login"}?lng=${zh ? "zh-CN" : "en"}`} target="_blank" rel="noopener noreferrer">{zh ? "打开服务端账户页（验证码与账户管理）" : "Open service account page (captcha and profile)"} ↗<span className="sr-only">{zh ? "（新标签页）" : " (new tab)"}</span></a> : null}</div><noscript><p>{zh ? "站内账户表单需要 JavaScript。" : "The account form needs JavaScript."}</p></noscript></section>;
}
