import {useStore} from "../arcade/createStore";
import {toastStore, dismissToast} from "../arcade/store";

// Achievement notifications, bottom-right, terminal-styled.
export default function Toasts() {
  const list = useStore(toastStore, s => s.list);
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {list.map(t => (
        <button
          key={t.key}
          className="toast"
          onClick={() => dismissToast(t.key)}
          aria-label={`Achievement unlocked: ${t.title}. ${t.desc} Click to dismiss.`}
        >
          <span className="toast__head">
            <span className="ok">[ achievement unlocked ]</span>
            <span className="dim">
              {t.count}/{t.total}
            </span>
          </span>
          <span className="toast__body">
            <span className="toast__icon" aria-hidden="true">
              {t.icon}
            </span>
            <span>
              <b>{t.title}</b>
              <span className="dim"> {t.desc}</span>
              {t.count === 1 && (
                <span className="toast__hint">
                  {t.total - 1} more hidden around the site. See ~/arcade.
                </span>
              )}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
