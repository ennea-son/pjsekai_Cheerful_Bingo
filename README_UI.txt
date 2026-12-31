Cheerful Bingo UI リニューアル（水色テーマ）
========================================
前回の3×3〜7×7対応版（2026年12月8日作成）を基にした差分です。

■ 導入手順
すでに前回のUIリニューアル版を導入済みの場合、css/app-ui.css の置き換えのみで色が変わります。
未導入の場合は、下記の通常手順で適用してください。
1. GitHub Desktop で使用しているリポジトリのローカルフォルダを開きます。
2. 既存の index.html と js/app.js、js/bingoManager.js をバックアップします。
3. ZIPを展開し、下記5ファイルを同じ階層に配置します。
   index.html          置換
   css/app-ui.css      新規追加
   js/app.js           置換
   js/bingoManager.js  置換
   js/uiState.js       新規追加
4. music_auto.json と jacket フォルダは絶対に置き換えないでください。
   その他のCSS・JS・Excel・更新スクリプトはそのまま残します。
   index.html は新しい app-ui.css のみを読み込むよう変更しており、
   旧CSSの削除は不要です。
5. ローカルHTTPサーバーで確認します。
   例: プロジェクトのフォルダで py -m http.server 8000
   http://localhost:8000/ をブラウザで開く
   (Visual Studio Code の Live Server などでも可)
6. 問題なければ GitHub Desktop で Commit to main → Push origin。
   Summary: Change UI theme to sky blue

■ 既存ファイルについて
js/bingo.js、js/bingoStorage.js、js/bingoExport.js、
js/filter.js、js/bingoCheck.js は変更しません。
4×4・6×6対応版とビンゴ名保存機能が導入済みである前提です。
保存済みビンゴのlocalStorageのキー・データ構造も変更していません。
公開URLを変えない場合、既存の保存履歴を引き継げる設計です。

■ 主な変更
- カード型のサイズ選択・選曲方法・中央マス設定
- 作成ステップの進捗と次の操作案内
- フィルターのリセット、検索結果件数、選択曲数・不足数の表示
- 選択済み曲の折りたたみ・スクロール一覧から個別解除
- 不足分ランダム選曲ダイアログとカード名編集ダイアログ
- チェック数と進捗バーの表示、保存履歴のカード型表示
- PC・スマホ向けレスポンシブ表示
- データ読み込みエラー時の再読み込み案内

■ 確認してほしい点
JavaScript構文、HTML IDの整合性、生成・検索・選択・保存履歴等の処理を
テスト用データとDOMの模擬環境で確認しています。
この環境では実ブラウザの起動ができなかったため、
PC・Android・iOS実機でのレイアウト、長押し、PNG保存、共有メニューを
公開前に確認してください。
現在のローカルリポジトリ・最新曲データ・ジャケットは取得していません。
ZIPに楽曲データやジャケットは含まれません。
========================================
