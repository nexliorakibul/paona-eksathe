import type { ReactNode } from "react";
import { Message } from "@/components/message";
import { errorMessage, isRefusal } from "@/lib/groups";

type Props = {
  title: string;
  error: Error;
  onRetry: () => void;
  /** The other way on, a link. */
  children: ReactNode;
};

/** A page whose data did not come. Trying again is offered unless the answer was a clear no. */
export function Problem({ title, error, onRetry, children }: Props) {
  return (
    <Message
      title={title}
      action={(
        <div className="actions">
          {!isRefusal(error) && <button className="btn btn-next" type="button" onClick={onRetry}>আবার চেষ্টা করুন</button>}
          {children}
        </div>
      )}
    >
      {errorMessage(error)}
    </Message>
  );
}
