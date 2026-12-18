# Homebrew formula for the PM Skills command-line tool.
#
#   brew tap mohitagw15856/pm-claude-skills https://github.com/mohitagw15856/pm-claude-skills
#   brew install pm-claude-skills
#
# The url and sha256 are rewritten by scripts/update-formula.mjs after each npm publish.
class PmClaudeSkills < Formula
  desc "Professional agent skills for Claude, ChatGPT, Gemini, Cursor and others"
  homepage "https://github.com/mohitagw15856/pm-claude-skills"
  url "https://registry.npmjs.org/pm-claude-skills/-/pm-claude-skills-86.0.0.tgz"
  sha256 "c351056fdcffecd75580179f69df7065263fe70d9dfa5b889bb5407822e3c372"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *std_npm_args
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/pm-claude-skills --version")
  end
end
