#!/usr/bin/env bash
set -uo pipefail

root="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
cd "$root" || exit 2

failures=0
source_prefix="(from\\s+|import\\s+|require\\(|import\\()['\"]"
code_globs=(-g '*.ts' -g '*.tsx' -g '*.js')

fail() {
  printf 'FAIL %s\n%s\n\n' "$1" "$2"
  failures=$((failures + 1))
}

check() {
  local rule="$1"
  shift
  local found
  found="$(rg --line-number --no-heading --color never "$@" 2>&1)"
  local code=$?
  if [ "$code" -eq 0 ]; then
    fail "$rule" "$found"
  elif [ "$code" -ne 1 ]; then
    fail "$rule: rg error" "$found"
  fi
}

for dir in app src/para src/ui src/screens src/lib; do
  if [ ! -d "$dir" ]; then
    fail "missing-folder" "$dir"
  fi
done

check "ui-imports-para-or-sdk" --pcre2 \
  -e "${source_prefix}(@getpara/|@/para/|@/screens/|@tanstack/|expo-router|expo-web-browser|expo-linking|viem|ethers|@solana/|@solana-program/|@cosmjs/|@stellar/|@mysten/|@meldcrypto/|react-native-plaid-link-sdk)" \
  "${code_globs[@]}" src/ui

check "lib-imports-outside-lib" --pcre2 \
  -e "${source_prefix}(?!\\./|@/lib/)" \
  "${code_globs[@]}" src/lib

check "para-imports-ui" --pcre2 \
  -e "${source_prefix}(@/ui/|@/screens/|expo-router|react-native-svg|react-native-reanimated|react-native-safe-area-context|react-native-gesture-handler|react-native-qrcode-svg|phosphor-react-native|expo-font|@expo-google-fonts/)" \
  "${code_globs[@]}" src/para

check "para-imports-react-native-views" --pcre2 --multiline \
  -e "import\\s+(type\\s+)?\\{[^}]*\\b(View|Text|TextInput|Pressable|ScrollView|FlatList|SectionList|Image|ImageBackground|Modal|StyleSheet|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|KeyboardAvoidingView|SafeAreaView|ActivityIndicator|Switch|Button|ViewStyle|TextStyle|ImageStyle|StyleProp)\\b[^}]*\\}\\s*from\\s*['\"]react-native['\"]" \
  -e "import\\s+\\*\\s+as\\s+\\w+\\s+from\\s*['\"]react-native['\"]" \
  "${code_globs[@]}" src/para

check "para-imports-webview-value" --pcre2 --multiline \
  -e "import\\s+(?!type\\b)[^;]*?from\\s*['\"]react-native-webview['\"]" \
  "${code_globs[@]}" src/para

para_tsx="$(rg --files src/para -g '*.tsx' -g '!*Provider.tsx' 2>&1)"
if [ -n "$para_tsx" ]; then
  fail "para-tsx-not-provider" "$para_tsx"
fi

check "screen-imports-sdk-or-ui-internals" --pcre2 \
  -e "${source_prefix}(@getpara/|react-native|viem|ethers|@solana/|@solana-program/|@cosmjs/|@stellar/|@mysten/|@meldcrypto/|@tanstack/|@/ui/(?!views/))" \
  "${code_globs[@]}" src/screens

check "screen-has-style" \
  -e 'StyleSheet' -e '\bstyle=' \
  "${code_globs[@]}" src/screens

route_failures=""
while IFS= read -r route; do
  count=0
  first=""
  second=""
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      *[![:space:]]*)
        count=$((count + 1))
        if [ "$count" -eq 1 ]; then first="$line"; fi
        if [ "$count" -eq 2 ]; then second="$line"; fi
        ;;
    esac
  done < "$route"
  reexport="^export \\{ ([A-Z][A-Za-z]*Screen) as default \\} from '@/screens/[a-z0-9/-]+/([A-Z][A-Za-z]*Screen)';$"
  named_import="^import \\{ ([A-Z][A-Za-z]*Screen) \\} from '@/screens/[a-z0-9/-]+/([A-Z][A-Za-z]*Screen)';$"
  thin=0
  if [ "$count" -eq 1 ] && [[ "$first" =~ $reexport ]] && [ "${BASH_REMATCH[1]}" = "${BASH_REMATCH[2]}" ]; then
    thin=1
  elif [ "$count" -eq 2 ] && [[ "$first" =~ $named_import ]] && [ "${BASH_REMATCH[1]}" = "${BASH_REMATCH[2]}" ]; then
    name="${BASH_REMATCH[1]}"
    if [ "$second" = "export default ${name};" ]; then
      thin=1
    fi
  fi
  if [ "$thin" -eq 0 ]; then
    route_failures="${route_failures}${route}"$'\n'
  fi
done < <(rg --files app -g '*.ts' -g '*.tsx' -g '!_layout.tsx' -g '!+native-intent.ts')
if [ -n "$route_failures" ]; then
  fail "route-not-thin" "$route_failures"
fi

check "layout-calls-hook" \
  -e '\buse[A-Z][A-Za-z0-9]*\(' \
  -g '_layout.tsx' app

check "layout-imports-outside-allowlist" --pcre2 \
  -e "(from\\s+|import\\s+|require\\()['\"](?!(react|expo-router|expo-status-bar|react-native-safe-area-context|react-native-gesture-handler|@/para/ParaAppProvider|@/para/auth/SignInFlowProvider|@/ui/FontsProvider)['\"])" \
  -g '_layout.tsx' app

check "parent-relative-import" --pcre2 \
  -e "${source_prefix}\\.\\./" \
  "${code_globs[@]}" app src

check "comment" --pcre2 \
  -e '(^|[\s;{}(),=])(//|/\*)' \
  "${code_globs[@]}" app src index.js babel.config.js metro.config.js eslint.config.js prettier.config.js

check "any-or-unknown-type" --pcre2 \
  -e '(:|<|\bas|\||&|,|=)\s*(any|unknown)(\s*([;,)>=\]|&\[{]|$)|\s+as\b)' \
  -g '*.ts' -g '*.tsx' app src

check "default-export-outside-routes" --pcre2 \
  -e '^\s*export\s+default\b' -e 'export\s*\{[^}]*\bas\s+default\b' \
  "${code_globs[@]}" src

if [ "$failures" -gt 0 ]; then
  printf '%s boundary rule(s) failed\n' "$failures"
  exit 1
fi
printf 'boundaries ok\n'
