import type { ReactNode } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { CheckIcon, DeleteIcon, ShareIcon } from "@/components/icons";
import { formatAmount, formatTaka, toBanglaDigits } from "@/lib/format";
import type { Member } from "@/lib/groups";
import { CONFIRMATIONS_NEEDED, isWaiting } from "@/lib/journey";

/** Beyond this there is no room for names, and beyond the second number not even for one cell each. */
const MOST_NAMED = 12;
const MOST_CELLS = 80;

const KINDS = ["open", "half", "done"] as const;
const kindOf = (member: Member) => KINDS[Math.min(member.confirmations, CONFIRMATIONS_NEEDED)];
const byConfirmations = (a: Member, b: Member) => b.confirmations - a.confirmations;

/** One person can be in the list twice, entered by a co-worker and by herself. Both would count in the letter. */
const isTwice = (member: Member, members: Member[]) => members.some(
  (other) => other !== member && other.name === member.name && other.joinedYear === member.joinedYear,
);

const since = (member: Member) => `${toBanglaDigits(member.joinedYear)} সাল থেকে`;

type StripProps = {
  members: Member[];
  /** The entry of the visitor, so it can stand out. */
  self: Member | null;
};

/** Everyone in the group, one block each. Confirmed people come first: the total above is theirs. */
export function PeopleStrip({ members, self }: StripProps) {
  const people = members.filter((member) => !member.excluded).sort(byConfirmations);
  if (people.length === 0) return null;
  const verified = people.filter((member) => !isWaiting(member)).length;
  const waiting = people.length - verified;

  return (
    <>
      {people.length > MOST_CELLS ? (
        <div className="crowd is-bar" aria-hidden="true">
          {KINDS.toReversed().map((kind) => {
            const count = people.filter((member) => kindOf(member) === kind).length;
            return count > 0 && <i key={kind} className={`is-${kind}`} style={{ flexGrow: count }} />;
          })}
        </div>
      ) : people.length > MOST_NAMED ? (
        <div className="crowd is-many" aria-hidden="true">
          {people.map((member) => <i key={member.id} className={`is-${kindOf(member)}`} />)}
        </div>
      ) : (
        <div className={self ? "crowd has-self" : "crowd"} aria-hidden="true">
          {people.map((member) => (
            <div key={member.id} className={member === self ? `is-${kindOf(member)} is-self` : `is-${kindOf(member)}`}>
              <Ticks count={Math.min(member.confirmations, CONFIRMATIONS_NEEDED)} />
              <span><b>{member === self ? "আপনি" : member.name}</b> {member.dues && <small>{formatAmount(member.dues.section20)}</small>}</span>
            </div>
          ))}
        </div>
      )}
      <p className="crowd-says">
        {verified > 0 && <span>{toBanglaDigits(verified)} জন যাচাই করা</span>}
        {waiting > 0 && (
          <span className="is-left">বাকি {toBanglaDigits(waiting)} জন মোট হিসাবে নেই</span>
        )}
      </p>
    </>
  );
}

function Ticks({ count }: { count: number }) {
  return <i className="vouched">{Array.from({ length: count }, (_, index) => <CheckIcon key={index} />)}</i>;
}

type ActionProps = {
  self: Member | null;
  onDelete: (member: Member) => void;
};

/** "(আপনি)" only when it is certain. Someone can also write for a co-worker who has no phone. */
function Name({ member, self }: { member: Member; self: Member | null }) {
  return <>{member.name}{member === self ? " (আপনি)" : member.isMine && <small> আপনার লেখা</small>}</>;
}

function DeleteButton({ member, onDelete }: { member: Member; onDelete: ActionProps["onDelete"] }) {
  return (
    <ConfirmButton
      className="btn btn-plain"
      label={<><DeleteIcon /> মুছুন</>}
      ariaLabel={`মুছুন, ${member.name}`}
      question={`${member.name}-এর তথ্য মুছে ফেলবেন?`}
      detail="দলের হিসাব থেকে মুছে যাবে, আগে প্রিন্ট করা চিঠি থেকে নয়। এটি ফেরানো যাবে না।"
      action="মুছে ফেলি"
      isDangerous
      onConfirm={() => onDelete(member)}
    />
  );
}

type WaitingProps = ActionProps & {
  members: Member[];
  canConfirm: boolean;
  onConfirm: (member: Member) => void;
  onShare: () => void;
};

/** Those who still need a co-worker to say "I know her". Two places to fill for each. */
export function WaitingPeople({ members, self, canConfirm, onConfirm, onShare, onDelete }: WaitingProps) {
  const isForMe = (member: Member) => canConfirm && !member.isMine && !member.confirmedByMe;
  const canHelp = members.some((member) => isWaiting(member) && isForMe(member));
  // Under "do you know any of them?" the co-workers come first, otherwise the visitor's own entry.
  const ownLast = canHelp ? 1 : -1;
  // Not by confirmations: the page refreshes itself, and nobody may move to where a finger is about to land.
  const waiting = members.filter(isWaiting).sort(
    (a, b) => ownLast * (Number(a.isMine) - Number(b.isMine)) || Number(a.confirmedByMe) - Number(b.confirmedByMe),
  );
  if (waiting.length === 0) return null;

  return (
    <section className={canHelp ? undefined : "follows-next"}>
      <h2>{canHelp ? "এঁদের কাউকে চেনেন?" : `যাচাই বাকি ${toBanglaDigits(waiting.length)} জন`}</h2>
      {canHelp && (
        <p className="soft">
          যাঁকে নিজে চেনেন, শুধু তাঁকে নিশ্চিত করুন। {toBanglaDigits(CONFIRMATIONS_NEEDED)} জন নিশ্চিত করলে যাচাই হয়।
        </p>
      )}
      <ul className="waiting">
        {waiting.map((member) => {
          const missing = CONFIRMATIONS_NEEDED - member.confirmations;
          const canVouch = isForMe(member);
          return (
            <li key={member.id} className={member.isMine ? "is-mine" : undefined}>
              <h3><Name member={member} self={self} /></h3>
              <p className="since">{since(member)}</p>
              {member.dues && <p className="waiting-sum"><small>কমপক্ষে</small> <b>{formatTaka(member.dues.section20)}</b></p>}
              <p className="say">
                {member.confirmedByMe && "আপনি নিশ্চিত করেছেন। "}আর {toBanglaDigits(missing)} জন লাগবে
              </p>
              <div className={canVouch ? "slots has-button" : "slots"}>
                {Array.from({ length: CONFIRMATIONS_NEEDED }, (_, slot) => {
                  if (slot < member.confirmations) return <span key={slot} className="is-filled" aria-hidden="true"><CheckIcon /></span>;
                  if (canVouch && slot === member.confirmations) {
                    return (
                      <ConfirmButton
                        key="vouch"
                        className="btn btn-next"
                        label="আমি চিনি"
                        ariaLabel={`আমি চিনি, ${member.name}`}
                        question={`${member.name}-কে নিজে চেনেন?`}
                        detail={`${isTwice(member, members)
                          ? "এই নামে একই সালের আরেকটি তথ্য দলে আছে। একই মানুষ হলে শুধু একটি নিশ্চিত করুন।"
                          : "একসঙ্গে কাজ করে থাকলে তবেই নিশ্চিত করুন।"} নিশ্চিত করলে তা আর ফেরানো যায় না।`}
                        action="হ্যাঁ, চিনি"
                        onConfirm={() => onConfirm(member)}
                      />
                    );
                  }
                  return <span key={slot} aria-hidden="true">বাকি</span>;
                })}
              </div>
              {member.isMine && (
                <div className="waiting-actions">
                  <button className="btn btn-line" type="button" onClick={onShare}><ShareIcon /> লিংক পাঠান</button>
                  <DeleteButton member={member} onDelete={onDelete} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type ListProps = ActionProps & {
  members: Member[];
  title: string;
  note?: string;
  /** Under the amounts, when the visitor may see them all. */
  total?: ReactNode;
};

/** One line for each person. A worker sees amounts only on their own line. */
export function PeopleList({ members, title, note, total, self, onDelete }: ListProps) {
  if (members.length === 0) return null;
  const showsPay = members.every((member) => member.dues);
  // The lines that say more than a name come first and take the whole width.
  const isFull = (member: Member) => showsPay || member.isMine || member.confirmedByMe;
  const sorted = [...members].sort((a, b) => Number(b.isMine) - Number(a.isMine) || Number(isFull(b)) - Number(isFull(a)));

  return (
    <section>
      <div className="head">
        <h2>{title}</h2>
        {showsPay && <p className="soft small">কমপক্ষে, টাকায়</p>}
      </div>
      {note && <p className="soft">{note}</p>}
      <ul className={showsPay ? "people" : "people is-short"}>
        {sorted.map((member) => (
          <li key={member.id} className={isFull(member) ? "is-full" : undefined}>
            <span className="vouch">
              <span className="sr">{toBanglaDigits(member.confirmations)} জন নিশ্চিত করেছেন: </span>
              <Ticks count={Math.min(member.confirmations, CONFIRMATIONS_NEEDED)} />
            </span>
            <span className="who"><b><Name member={member} self={self} /></b> <small>{since(member)}</small></span>
            {member.confirmedByMe && <span className="by-me">আপনি নিশ্চিত করেছেন</span>}
            {member.isMine && <DeleteButton member={member} onDelete={onDelete} />}
            {member.dues && <span className="part-sum">{formatAmount(member.dues.section20)}<span className="sr"> টাকা</span></span>}
          </li>
        ))}
      </ul>
      {total}
    </section>
  );
}
