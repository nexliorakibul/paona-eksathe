import type { ReactNode } from "react";

type Props = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** The footer waits as well, so it is not seen and then pushed away. */
  isLoading?: boolean;
};

/** A page that has one thing to say: nothing here yet, something went wrong, or please wait. */
export function Message({ title, children, action, isLoading }: Props) {
  return (
    <div className="sheet is-top is-one">
      <div className={isLoading ? "message is-loading" : "message"}>
        <h1 tabIndex={-1}>{title}</h1>
        {children && <div role="status">{children}</div>}
        {action}
      </div>
    </div>
  );
}
