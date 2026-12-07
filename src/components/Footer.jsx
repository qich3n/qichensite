import {profile} from "../data";

export default function Footer({onReboot}) {
  return (
    <footer className="footer">
      <p>
        <span className="prompt">qi@chen:~$</span> logout
      </p>
      <p className="dim">Connection to {profile.handle}.me closed.</p>
      <div className="footer__row">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span className="dim">
          psst: press <kbd>/</kbd> and try <code>sudo hire qi</code>
        </span>
        <button className="link-btn" onClick={onReboot}>
          ↻ reboot
        </button>
      </div>
    </footer>
  );
}
