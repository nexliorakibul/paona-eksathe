"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Amount, LawLine } from "@/components/claim";
import { AddPersonIcon, ChecksIcon, ChevronIcon, NextIcon, ShareIcon } from "@/components/icons";
import { NearestLimit } from "@/components/limits";
import { Message } from "@/components/message";
import { NextUp } from "@/components/next-up";
import { Notice, useNotice } from "@/components/notice";
import { Problem } from "@/components/problem";
import { PeopleList, PeopleStrip, WaitingPeople } from "@/components/people";
import { Shell } from "@/components/shell";
import { formatAmount, formatDate, formatTaka, toBanglaDigits } from "@/lib/format";
import { confirmMember, deleteEntry, errorMessage, viewGroup, type GroupView, type Member } from "@/lib/groups";
import { CONFIRMATIONS_NEEDED, isWaiting, ownEntries, selfIn } from "@/lib/journey";
import { shareLink } from "@/lib/share";
import { useClaimPath } from "@/lib/use-claim-path";

const REFRESH_MS = 5_000;

/** With fewer confirmed people a total would give away one person's pay. The database holds it back. */
const FEWEST_FOR_TOTAL = 5;

const intoView = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center" });

export function GroupPage({ id }: { id: string }) {
  const [group, setGroup] = useState<GroupView | null>(null);
  const [problem, setProblem] = useState<Error>();
  const [hasLeft, setHasLeft] = useState(false);
  const [link, setLink] = useState("");
  const [notice, setNotice] = useNotice();
  const path = useClaimPath(group);

  const refresh = useCallback(
    () => viewGroup(id).then(
      (next) => {
        // Not while the app is asking something: the list could move, and the question with it.
        if (document.querySelector("dialog[open]")) return;
        setGroup(next);
        setProblem(undefined);
      },
      setProblem,
    ),
    [id],
  );

  // Co-workers join from their own phones, so the page keeps itself up to date.
  useEffect(() => {
    // Next.js keeps this page alive. Someone who left may have joined again by the next visit, so that one starts afresh.
    if (hasLeft) return () => { setHasLeft(false); setGroup(null); setProblem(undefined); };
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh, hasLeft]);

  if (!group) {
    return (
      <Shell at="group" path={path}>
        {problem ? (
          <Problem title="দলের পাতা খোলা গেল না" error={problem} onRetry={() => { setProblem(undefined); void refresh(); }}>
            <Link className="btn btn-line" href="/dol">আমার দল দেখি</Link>
          </Problem>
        ) : (
          <Message title="দলের পাতা" isLoading>দলের তথ্য আনা হচ্ছে…</Message>
        )}
      </Shell>
    );
  }

  const joinPage = `/jog/${group.joinCode}`;
  if (hasLeft) {
    return (
      <Shell at="group">
        <Message title="আপনার তথ্য মুছে গেছে" action={<Link className="btn btn-line" href={joinPage}>আবার যোগ দিই</Link>}>
          {group.factoryName}: দলের পাতা এই ফোনে আর খুলবে না। চাইলে আবার যোগ দিতে পারবেন।
        </Message>
      </Shell>
    );
  }

  const { members, canSeeLetter, canConfirm, verifiedCount, verifiedTotal } = group;
  const mine = ownEntries(group);
  const self = selfIn(group);
  const verified = members.filter((member) => !member.excluded && !isWaiting(member));
  const leftOut = members.filter((member) => member.excluded);
  const waitingCount = members.filter(isWaiting).length;

  async function share() {
    const url = `${window.location.origin}${joinPage}`;
    const result = await shareLink(url, `${group?.factoryName}: পাওনা আদায়ের দলে যোগ দিন`);
    if (result === "copied") setNotice({ text: "লিংক কপি হয়েছে। এখন WhatsApp-এ পাঠান।" });
    if (result === "failed") setLink(url);
  }

  async function act(action: Promise<unknown>, done: string): Promise<boolean> {
    try {
      await action;
    } catch (error) {
      setNotice({ text: errorMessage(error), isError: true });
      return false;
    }
    setNotice({ text: done });
    await refresh();
    return true;
  }

  async function remove(member: Member) {
    // Everyone shares the demo accounts, so what was confirmed there stays for the next visitor.
    if (group?.isDemo && !isWaiting(member)) {
      setNotice({ text: "ডেমোতে যাচাই করা তথ্য মোছা যায় না, কারণ সবাই একই ডেমো দেখেন।", isError: true });
      return;
    }
    const isGone = await act(deleteEntry(member.id), `${member.name}-এর তথ্য মুছে গেছে।`);
    // The database opens a group only for its representative and for those who wrote an entry.
    if (isGone && !canSeeLetter && mine.length === 1) setHasLeft(true);
  }

  return (
    <Shell at="group" path={path} isDemo={group.isDemo} hasDock={canSeeLetter}>
      <div className="claim">
        <section className="claim-money">
          <h1>{group.factoryName}</h1>
          <p className="place">{group.area}। বন্ধ হয়েছে {formatDate(group.closedOn)}।</p>
          <GroupTotal group={group} />
          <PeopleStrip members={members} self={self} />
        </section>
        {!canSeeLetter && <OwnClaims mine={mine} isSelf={self !== null} />}
        <NearestLimit closedOn={group.closedOn} />
        {canSeeLetter && <Next group={group} waitingCount={waitingCount} joinPage={joinPage} onShare={share} />}
      </div>
      <div className="sheet">
        <div className="sheet-main">
          {problem && <p className="error" role="alert">{errorMessage(problem)}</p>}
          {link && <p className="panel" role="status" ref={intoView}>লিংকটি কপি করা গেল না। এটি লিখে পাঠান: <b className="address">{link}</b></p>}
          <WaitingPeople
            members={members}
            self={self}
            canConfirm={canConfirm}
            onConfirm={(member) => act(confirmMember(member.id), `${member.name}-কে নিশ্চিত করেছেন।`)}
            onDelete={remove}
            onShare={share}
          />
          <PeopleList
            title={`যাচাই করা ${toBanglaDigits(verified.length)} জন`}
            members={verified}
            self={self}
            onDelete={remove}
            total={canSeeLetter && verifiedTotal && (
              <p className="people-total">
                {toBanglaDigits(verifiedCount)} জনের মোট, কমপক্ষে <b>{formatAmount(verifiedTotal.section20)} টাকা</b>
              </p>
            )}
          />
          <PeopleList
            title={`মোট হিসাবের বাইরে ${toBanglaDigits(leftOut.length)} জন`}
            note="অ্যাডমিন এঁদের তথ্য মোট হিসাব ও দাবিপত্র থেকে বাদ রেখেছেন। কারণ জানতে প্রতিনিধির সঙ্গে কথা বলুন।"
            members={leftOut}
            self={self}
            onDelete={remove}
          />
        </div>
        <div className="sheet-side">
          <section>
            <h2>দল বড় করুন</h2>
            <div className="rows">
              {!canSeeLetter && (
                <button className="row-link" type="button" onClick={share}>
                  <ShareIcon /> <span><b>লিংক পাঠান</b> <small>শুধু চেনা সহকর্মীদের</small></span> <ChevronIcon />
                </button>
              )}
              <Link className="row-link" href={joinPage}>
                <AddPersonIcon />
                {canConfirm
                  ? <span><b>অন্যের তথ্য দিন</b> <small>যাঁর ফোন নেই, তাঁকে জিজ্ঞেস করে লিখুন</small></span>
                  : <span><b>তথ্য দিন</b> <small>নিজের, বা যাঁর ফোন নেই তাঁকে জিজ্ঞেস করে</small></span>}
                <ChevronIcon />
              </Link>
            </div>
          </section>
          <section>
            <h2>কে কী দেখেন</h2>
            <p className="soft">দলে একজনের পাওনা দেখেন শুধু তিনি, প্রতিনিধি আর অ্যাডমিন। সহকর্মীরা দেখেন নাম আর কোন সাল থেকে চাকরি।</p>
            {!group.isDemo && (
              <p className="soft">
                {canSeeLetter ? "দাবিপত্র খুলতে" : "নিজের তথ্য দেখতে বা মুছতে"} পারবেন শুধু এই ফোনের এই ব্রাউজার থেকে।
                ব্রাউজারের ডেটা মুছবেন না।
              </p>
            )}
          </section>
        </div>
      </div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/** What all confirmed people are owed together, or why it is not shown yet. */
function GroupTotal({ group: { members, verifiedCount, verifiedTotal } }: { group: GroupView }) {
  if (verifiedCount > 0 && verifiedTotal) {
    return (
      <>
        <h2 className="claim-label">যাচাই করা {toBanglaDigits(verifiedCount)} জনের আনুমানিক পাওনা, কমপক্ষে</h2>
        <Amount paisa={verifiedTotal.section20} />
        <LawLine section26={verifiedTotal.section26} />
      </>
    );
  }
  const [amount, why] = members.length === 0
    ? ["এখনো কেউ তথ্য দেননি", "লিংক পেয়ে সহকর্মীরা তথ্য দিলে এখানে উঠবে।"]
    : verifiedCount === 0
      ? ["এখনো ওঠেনি", `${toBanglaDigits(CONFIRMATIONS_NEEDED)} জন সহকর্মী চিনলে একজনের পাওনা এখানে উঠবে।`]
      : [
          `আরও ${toBanglaDigits(FEWEST_FOR_TOTAL - verifiedCount)} জন যাচাই হলে দেখা যাবে`,
          "কম জনের মোট দেখালে একজনের বেতন বোঝা যেতে পারে।",
        ];
  return (
    <>
      <h2 className="claim-label">যাচাই করা সবার আনুমানিক পাওনা</h2>
      <p className="amount is-empty">{amount}</p>
      <p className="claim-law">{why}</p>
    </>
  );
}

/** A worker's own amount, and whether it counts yet. */
function OwnClaims({ mine, isSelf }: { mine: Member[]; isSelf: boolean }) {
  if (mine.length === 0) return null;
  const paisa = mine.reduce((sum, { dues }) => sum + (dues?.section20 ?? 0), 0);
  const missing = Math.max(...mine.map(({ confirmations }) => CONFIRMATIONS_NEEDED - confirmations));
  let state: ReactNode = `আরও ${toBanglaDigits(missing)} জনের নিশ্চিত করা দরকার`;
  if (mine.some(({ excluded }) => excluded)) state = "অ্যাডমিন মোট হিসাব থেকে বাদ রেখেছেন";
  else if (missing <= 0) state = <><ChecksIcon /> যাচাই করা। দাবিপত্রে নাম দিয়ে থাকলে প্রতিনিধির কাছে গিয়ে সই করুন।</>;
  return (
    <section className="own">
      <h2>{isSelf ? "আপনার" : `আপনার লেখা ${toBanglaDigits(mine.length)} জনের`} আনুমানিক পাওনা, কমপক্ষে</h2>
      <p className="own-sum">{formatTaka(paisa)}</p>
      <p className="own-state">{state}</p>
    </section>
  );
}

type NextProps = { group: GroupView; waitingCount: number; joinPage: string; onShare: () => void };

/** The representative looks after everyone: first the link, and once nobody is waiting the letter. */
function Next({ group, waitingCount, joinPage, onShare }: NextProps) {
  const count = toBanglaDigits(group.verifiedCount);
  const letterPage = `/dol/${group.id}/dabipotro`;
  const share = (look: string) => (
    <button className={`btn ${look}`} type="button" onClick={onShare}><ShareIcon /> লিংক পাঠান</button>
  );

  if (group.members.length === 0) {
    return (
      <NextUp
        title="সহকর্মীদের লিংক পাঠান"
        actions={<>{share("btn-next")}<Link className="btn btn-line" href={joinPage}>নিজের তথ্য দিই</Link></>}
      >
        লিংক খুলে তাঁরা নিজের তথ্য দেবেন। শুধু চেনা সহকর্মীদের পাঠান।
      </NextUp>
    );
  }
  if (waitingCount > 0) {
    return (
      <NextUp
        title={`আরও ${toBanglaDigits(waitingCount)} জনের যাচাই বাকি`}
        actions={<>{share("btn-next")}{group.verifiedCount > 0 && <Link className="btn btn-line" href={letterPage}>দাবিপত্র, {count} জনের</Link>}</>}
      >
        যাঁরা {waitingCount === 1 ? "এঁকে" : "এঁদের"} চেনেন, তাঁদের লিংক পাঠান।
      </NextUp>
    );
  }
  return (
    <NextUp
      title="দাবিপত্র তৈরি আছে"
      actions={<><Link className="btn btn-next" href={letterPage}>দাবিপত্র দেখি <NextIcon /></Link>{share("btn-line")}</>}
    >
      যাচাই করা {count} জনের পাওনা এক চিঠিতে। প্রিন্ট করুন, তালিকায় যাঁদের নাম আছে তাঁরা সই দেবেন।
    </NextUp>
  );
}
