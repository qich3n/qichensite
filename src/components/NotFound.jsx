export default function NotFound({path}) {
  return (
    <main className="notfound">
      <p>
        <span className="prompt">qi@chen:~$</span> cd {path}
      </p>
      <p>
        <span className="err">bash:</span> cd: {path}: No such file or directory
      </p>
      <p className="notfound__code glow">404</p>
      <p>
        <span className="prompt">qi@chen:~$</span> <a href="/">cd ~</a>
        <span className="cursor" />
      </p>
    </main>
  );
}
