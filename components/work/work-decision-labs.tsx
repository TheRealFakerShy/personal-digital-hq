import { useState } from "react";
import type { Locale } from "@/lib/site";
import s from "./work-decision-cases.module.css";

export function WorkDecisionLab({ id, locale, ready }: { id: string; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const title = {
    monday: zh ? "实验：订单少了，还是每单少买了？" : "Lab: fewer orders or fewer items per order?",
    approval: zh ? "实验：测试审批边界" : "Lab: test the approval boundary",
    zero: zh ? "实验：调一辆车值不值？" : "Lab: is one bike worth moving?",
    schedule: zh ? "实验：预算差异从哪来？" : "Lab: where does the budget variance come from?",
  };
  if (id !== "monday" && id !== "approval" && id !== "schedule" && id !== "zero") return null;
  return <details className={s.lab} id={`lab-${id}`}>
    <summary>{title[id]}</summary>
    <div className={s.labBody}>
      {id === "monday" && <OrderLab zh={zh} ready={ready} />}
      {id === "approval" && <ApprovalLab zh={zh} ready={ready} />}
      {id === "zero" && <BikeLab zh={zh} ready={ready} />}
      {id === "schedule" && <ScheduleLab zh={zh} ready={ready} />}
    </div>
  </details>;
}

function OrderLab({ zh, ready }: { zh: boolean; ready: boolean }) {
  const [orders, setOrders] = useState(80);
  const [basket, setBasket] = useState(2);
  const volume = orders * basket;
  const orderEffect = (orders - 100) * 2;
  const basketEffect = orders * (basket - 2);
  const units = (value: number) => (value > 0 ? "+" : "") + value.toFixed(0);
  return <>
    <p>{zh ? "模拟数据。上周 100 单，平均每单 2 件，共 200 件。调节本周数据，把销量变化拆成两部分。" : "Simulated data. Last week: 100 orders at 2 items per order, or 200 items. Adjust this week to split the volume change into two parts."}</p>
    <fieldset className={s.labControls} disabled={!ready}>
      <legend>{zh ? "本周" : "This week"}</legend>
      <label>{zh ? "订单数" : "Orders"} <strong>{orders}</strong>
        <input type="range" aria-label={zh ? "订单数" : "Orders"} min={40} max={160} step={5} value={orders} onChange={e => setOrders(Number(e.target.value))} />
      </label>
      <label>{zh ? "平均每单件数" : "Items per order"} <strong>{basket.toFixed(1)}</strong>
        <input type="range" aria-label={zh ? "平均每单件数" : "Items per order"} min={1} max={3} step={.2} value={basket} onChange={e => setBasket(Number(e.target.value))} />
      </label>
    </fieldset>
    <dl className={s.labMetrics}>
      <div><dt>{zh ? "本周销量" : "This week's volume"}</dt><dd>{volume.toFixed(0)}</dd></div>
      <div><dt>{zh ? "订单数变化" : "Order effect"}</dt><dd>{units(orderEffect)}</dd></div>
      <div><dt>{zh ? "每单件数变化" : "Basket effect"}</dt><dd>{units(basketEffect)}</dd></div>
    </dl>
    <p>{zh ? "先以原每单件数算订单数影响，再用本周订单数算每单件数影响。" : "Apply the old basket size to the order change, then apply this week's orders to the basket-size change."}</p>
  </>;
}

function ApprovalLab({ zh, ready }: { zh: boolean; ready: boolean }) {
  const [inclusive, setInclusive] = useState(false);
  const [threshold, setThreshold] = useState(5000);
  return <>
    <fieldset className={s.labControls} disabled={!ready}>
      <legend>{zh ? "审批规则" : "Approval rule"}</legend>
      <label>{zh ? "比较方式" : "Comparison"}
        <select value={inclusive ? "inclusive" : "strict"} onChange={e => setInclusive(e.target.value === "inclusive")}>
          <option value="strict">{zh ? "超过门槛" : "Above threshold"}</option>
          <option value="inclusive">{zh ? "达到或超过门槛" : "At or above threshold"}</option>
        </select>
      </label>
      <label>{zh ? "审批门槛" : "Threshold"}
        <select value={threshold} onChange={e => setThreshold(Number(e.target.value))}>
          {[4000, 5000, 6000].map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
    </fieldset>
    <table className={s.labTable}>
      <thead><tr><th scope="col">{zh ? "输入金额" : "Input"}</th><th scope="col">{zh ? "处理结果" : "Outcome"}</th></tr></thead>
      <tbody>{[null, threshold - 1, threshold, threshold + 1].map(amount => {
        const review = amount !== null && (amount > threshold || (inclusive && amount === threshold));
        return <tr key={amount ?? "blank"}>
          <th scope="row">{amount ?? (zh ? "留空" : "Blank")}</th>
          <td>{amount === null ? (zh ? "补填金额" : "Request an amount") : review ? (zh ? "转审批" : "Send for review") : (zh ? "正常处理" : "Continue")}</td>
        </tr>;
      })}</tbody>
    </table>
  </>;
}

function ScheduleLab({ zh, ready }: { zh: boolean; ready: boolean }) {
  const [earned, setEarned] = useState(35);
  const [spent, setSpent] = useState(45);
  const planned = 60;
  const signed = (value: number) => (value > 0 ? "+" : "") + value;
  const bars = [
    { label: zh ? "计划价值" : "Planned value", value: planned },
    { label: zh ? "已完成工作的预算价值" : "Earned value", value: earned },
    { label: zh ? "实际成本" : "Actual cost", value: spent },
  ];
  return <>
    <p>{zh ? "模拟数据，以千元为单位。到本月截止日，原计划应完成价值 60 的工作。" : "Simulated data in thousands. At the reporting date, the plan calls for 60 worth of completed work."}</p>
    <fieldset className={s.labControls} disabled={!ready}>
      <legend>{zh ? "本期实绩" : "This period's actuals"}</legend>
      <label>{zh ? "已完成工作的预算价值" : "Earned value"}
        <input type="range" min={0} max={100} step={5} value={earned} onChange={e => setEarned(Number(e.target.value))} />
      </label>
      <label>{zh ? "实际成本" : "Actual cost"}
        <input type="range" min={0} max={100} step={5} value={spent} onChange={e => setSpent(Number(e.target.value))} />
      </label>
    </fieldset>
    <div className={s.labBars}>{bars.map(bar => <div key={bar.label}>
      <span>{bar.label} <strong>{bar.value}</strong></span>
      <meter aria-label={bar.label} min={0} max={100} value={bar.value} />
    </div>)}</div>
    <dl className={s.labMetrics}>
      <div><dt>{zh ? "进度偏差" : "Schedule variance"}</dt><dd>{signed(earned - planned)}</dd></div>
      <div><dt>{zh ? "成本偏差" : "Cost variance"}</dt><dd>{signed(earned - spent)}</dd></div>
    </dl>
  </>;
}

function BikeLab({ zh, ready }: { zh: boolean; ready: boolean }) {
  const [penalty, setPenalty] = useState(8);
  const [countShortage, setCountShortage] = useState(true);
  const [moveCost, setMoveCost] = useState(5);
  const stay = countShortage ? penalty : 0;
  const move = moveCost;
  const result = move < stay ? (zh ? "调一辆车" : "Move one bike")
    : move > stay ? (zh ? "原地留车" : "Leave it in place")
    : (zh ? "两案成本相同" : "Both options cost the same");
  return <>
    <p>{zh ? "模拟两站：甲站多一辆车，乙站缺一辆。调车可补足缺口。调整两种代价，再试试漏算缺车会发生什么。" : "Two simulated stations: one has a spare bike, the other is one short. Move it to clear the shortage. Adjust both costs and try omitting the shortage term."}</p>
    <fieldset className={s.labControls} disabled={!ready}>
      <legend>{zh ? "目标函数的两项代价" : "Cost terms"}</legend>
      <label>{zh ? "调车成本" : "Relocation cost"} <strong>{moveCost}</strong>
        <input type="range" aria-label={zh ? "调车成本" : "Relocation cost"} min={1} max={15} value={moveCost} onChange={e => setMoveCost(Number(e.target.value))} />
      </label>
      <label>{zh ? "缺车惩罚" : "Shortage penalty"} <strong>{penalty}</strong>
        <input type="range" aria-label={zh ? "缺车惩罚" : "Shortage penalty"} min={0} max={15} value={penalty} onChange={e => setPenalty(Number(e.target.value))} />
      </label>
      <label className={s.labCheck}><input type="checkbox" checked={countShortage} onChange={e => setCountShortage(e.target.checked)} />{zh ? "计入缺车惩罚" : "Count the shortage penalty"}</label>
    </fieldset>
    <table className={s.labTable}>
      <thead><tr><th scope="col">{zh ? "方案" : "Plan"}</th><th scope="col">{zh ? "计入成本" : "Cost counted"}</th><th scope="col">{zh ? "仍缺车" : "Bikes short"}</th></tr></thead>
      <tbody>
        <tr><th scope="row">{zh ? "留车" : "Stay"}</th><td>{stay}</td><td>1</td></tr>
        <tr><th scope="row">{zh ? "调车" : "Move"}</th><td>{move}</td><td>0</td></tr>
      </tbody>
    </table>
    <p className={s.labResult}>{zh ? "最低计入成本" : "Lowest counted cost"} · <strong>{result}</strong></p>
  </>;
}
