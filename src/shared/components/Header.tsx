import { Avatar } from "./Avatar";

interface HeaderProps {
  title: string;
  user: { name: string };
}

export function Header({ title, user }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-100 bg-white px-6">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      <Avatar name={user.name} size="md" />
    </header>
  );
}
