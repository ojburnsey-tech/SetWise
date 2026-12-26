\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{setandmark}[2026/12/23 SetAndMark papers and mark schemes]

\newif\ifSWscheme
\newif\ifSWlarge
\newcommand\SWk{1}
\DeclareOption{scheme}{\SWschemetrue}
\DeclareOption{largeprint}{\SWlargetrue\renewcommand\SWk{1.4}}
\DeclareOption*{\edef\SWdesign{\CurrentOption}}
\ProcessOptions\relax
\LoadClass{article}
\RequirePackage{iftex}
\RequireLuaTeX
\RequirePackage[a4paper]{geometry}
\RequirePackage{fontspec}
\RequirePackage{xcolor}
\RequirePackage{tikz}
\RequirePackage{tabularray}
\newcommand\SWfinale{}
\AtEndDocument{\par\SWfinale}
\RequirePackage{lastpage}
\RequirePackage{keyval}
\RequirePackage{graphicx}
\directlua{require("setandmark")}

\newcommand\SWfontfamily[4][]{%
  \newfontfamily#2{#3.ttf}[Path=fonts/,BoldFont=#4.ttf,UprightFeatures={RawFeature={fallback=setandmarksymbols}},BoldFeatures={RawFeature={fallback=setandmarksymbolsbold}},#1]}
\newfontfamily\SWmono{DejaVuSansMono.ttf}[Path=fonts/,BoldFont=DejaVuSansMono.ttf]

\newcommand\SWfs[2]{\fontsize{\fpeval{#1*\SWk}bp}{\fpeval{#1*#2*\SWk}bp}\selectfont}
\newcommand\SWfx[2]{\fontsize{#1bp}{\fpeval{#1*#2}bp}\selectfont}
\newcommand\SWfit[5]{\edef\SWfitted{\directlua{setandmark.fit("\luaescapestring{\unexpanded\expandafter{#1}}","#2","#3")}}\fontsize{\fpeval{\SWfitted*#5}bp}{\fpeval{\SWfitted*#4*#5}bp}\selectfont}
\newlength\SWunitlength
\newcommand\SWdim[1]{\dimexpr\fpeval{#1*\SWk}bp\relax}

\define@key{swpaper}{title}{\gdef\SWtitle{#1}}
\define@key{swpaper}{subject}{\gdef\SWsubject{#1}}
\define@key{swpaper}{unit}{\gdef\SWunit{#1}}
\define@key{swpaper}{minutes}{\gdef\SWminutes{#1}}
\define@key{swpaper}{school}{\gdef\SWschool{#1}}
\define@key{swpaper}{crest}{\gdef\SWcrestfile{#1}}
\newcommand\SWtitle{Untitled paper}
\newcommand\SWsubject{}
\newcommand\SWunit{}
\newcommand\SWminutes{45}
\let\SWschool\@empty
\let\SWcrestfile\@empty
\newcommand\setpaper[1]{\setkeys{swpaper}{#1}}
\newcommand\SWcrest[1]{\ifx\SWcrestfile\@empty\else\includegraphics[width=#1,height=#1,keepaspectratio]{\SWcrestfile}\fi}
\newcommand\SWifschool[2]{\ifx\SWschool\@empty\ifx\SWcrestfile\@empty#2\else#1\fi\else#1\fi}
\newcommand\SWifstring[3]{\begingroup\edef\SWtested{\detokenize{#1}}\ifx\SWtested\@empty\endgroup#3\else\endgroup#2\fi}

\newcommand\SWcolour[1]{\directlua{tex.sprint(setandmark.colour(#1,\SWcolours))}}
\newcommand\SWcolours{1}
\newcommand\SWinstructions{}
\newcommand\instruction[1]{\g@addto@macro\SWinstructions{\SWinstruction{#1}}}
\newcommand\SWinstruction[1]{#1\par}

\newcommand\SWtotal{\directlua{tex.sprint(setandmark.total())}}
\newcommand\SWmarkword[1]{\ifnum#1=1 mark\else marks\fi}
\newcommand\SWquestionmarks{\directlua{setandmark.of(\theSWquestion)}}
\newcommand\SWsubjectline{\SWsubject\ifSWscheme\space mark scheme\fi}
\newcommand\SWcliplength{72}
\newcommand\SWrunning{\ifSWscheme Mark scheme: \fi\directlua{setandmark.clip("\luaescapestring{\unexpanded\expandafter{\SWtitle}}",\SWcliplength)}}
\newcommand\SWeachpart[1]{\directlua{setandmark.eachpart("\luaescapestring{\string#1}")}}
\newcommand\SWeachquestion[1]{\directlua{setandmark.eachquestion("\luaescapestring{\string#1}",\SWminutes)}}
\newcommand\SWeachtopic[1]{\directlua{setandmark.eachtopic("\luaescapestring{\string#1}")}}
\newcommand\SWfinish{\directlua{setandmark.finish(\theSWquestion,\SWminutes)}}

\newcommand\SWauxpart[3]{\directlua{setandmark.part(#1,"\luaescapestring{\unexpanded{#2}}",#3)}}
\newcommand\SWauxtopic[2]{\directlua{setandmark.topic(#1,"\luaescapestring{\unexpanded{#2}}")}}
\newcommand\SWauxplace[3]{\directlua{setandmark.position("#1",#2,#3)}}
\AtEndDocument{\gdef\SWauxpart#1#2#3{}\gdef\SWauxtopic#1#2{}\gdef\SWauxplace#1#2#3{}}
\newcommand\SWnotepart[3]{\immediate\write\@auxout{\string\SWauxpart{#1}{#2}{#3}}}
\newcommand\SWnotetopic[2]{\immediate\write\@auxout{\string\SWauxtopic{#1}{\unexpanded{#2}}}}
\newcommand\SWnoteplace[1]{\savepos\edef\SWkey{#1}\expandafter\SWwriteplace\expandafter{\SWkey}}
\newcommand\SWwriteplace[1]{\write\@auxout{\string\SWauxplace{#1}{\the\c@page}{\number\lastypos}}}

\newcommand\SWendmark[1]{\ifSWscheme\else\ifnum\c@page=\SWlastpage\relax#1\fi\fi}
\newcommand\SWlastpage{0}
\AtBeginDocument{\@ifundefined{r@LastPage}{}{\expandafter\SWreadlast\csname r@LastPage\endcsname}}
\newcommand\SWreadlast[1]{\expandafter\SWsplitlast#1\relax\relax}
\def\SWsplitlast#1#2#3\relax{\gdef\SWlastpage{#2}}
\newcommand\SWpages{\SWlastpage}

\newcommand\SWbackground[1]{\AddToHook{shipout/background}{\put(0,0){\begin{tikzpicture}[overlay,x=1bp,y=-1bp]\normalfont\SWtext#1\end{tikzpicture}}}}

\AddToHook{shipout/foreground}{\put(0,0){\begin{tikzpicture}[overlay,x=1bp,y=-1bp]\normalfont
  \node[anchor=base,inner sep=0pt,font=\sffamily\fontsize{7bp}{7bp}\selectfont,text=black!70] at (\fpeval{\paperwidth/2bp},\fpeval{\paperheight/1bp-12}) {Practice paper, not an official exam paper};\end{tikzpicture}}}

\newbox\SWbox
\newbox\SWleftbox
\newbox\SWrightbox
\newdimen\SWheight
\newdimen\SWspare
\newcommand\SWtext{\normalsize}
\newcommand\SWragged{\raggedright\hyphenpenalty=10000\exhyphenpenalty=10000\parindent=0pt\parskip=0pt\relax}
\newcommand\SWsetwidth[1]{\hsize=#1\relax\linewidth=\hsize\columnwidth=\hsize\textwidth=\hsize}
\newcommand\SWopenbox[1]{\setbox\SWbox=\vbox\bgroup\color@begingroup\SWsetwidth{#1}\SWtext\SWragged\everypar={\everypar={}\strut}}
\newcommand\SWset[3]{\setbox#1=\vbox{\color@begingroup\SWsetwidth{#2}\SWtext\SWragged#3\SWendtext\color@endgroup}}
\newcommand\SWbleed[1]{\hbox{}\nointerlineskip\nobreak\vskip-#1\relax\nointerlineskip}
\newcommand\SWclosebox{\SWendtext\color@endgroup\egroup}
\newcommand\SWendtext{\ifhmode\unskip\@finalstrut\strutbox\fi\par}
\newcommand\SWneed[1]{\par\penalty-100\begingroup\dimen@=\dimexpr#1\relax\dimen@ii\pagegoal\advance\dimen@ii-\pagetotal\ifdim\dimen@>\dimen@ii\ifdim\dimen@ii>\z@\vfil\fi\break\fi\endgroup}
\newcommand\SWmeasure{\SWheight=\dimexpr\ht\SWbox+\dp\SWbox\relax}
\newcommand\SWemit[1]{\nointerlineskip\SWmeasure\ifdim\SWheight>.6\textheight\directlua{setandmark.shift(\number\SWbox,\number\dimexpr#1\relax)}\unvbox\SWbox\else\hbox{\hskip#1\relax\box\SWbox}\fi\nointerlineskip}
\splittopskip=0pt
\splitmaxdepth=\maxdimen
\newif\ifSWpending
\newcommand\SWhead{}
\newcommand\SWopenhead[1]{\ifSWpending\global\SWpendingfalse\SWmeasure\SWneed{\ifdim\SWheight>.6\textheight 160bp\else\SWheight+#1\fi}\SWhead\fi}
\newcommand\SWfirstline[1]{\lower\dimexpr\ht#1-\ht\strutbox\relax\box#1}
\newcommand\SWoverlay[2]{\nointerlineskip\hbox to\textwidth{\vbox to\z@{\hbox to\textwidth{\strut\rlap{#1}\hfil\llap{#2}}\vss}}\nobreak\nointerlineskip}
\newcommand\SWrow[5]{\SWmeasure\SWneed{#1+\ifdim\SWheight>.6\textheight 90bp\else\SWheight+#2\fi}\ifdim#1>\z@\vskip#1\relax\fi\SWoverlay{#3}{#5}\SWemit{#4}}

\newcommand\SWtextrow[8]{{\SWset\SWbox{#5}{#7\strut#8}#7\SWrow{#1}{#2}{#3}{#4}{#6}}}
\newcommand\SWrule[2]{\nointerlineskip\hbox{\color{#1}\vrule height#2 width\hsize}\nointerlineskip}
\newcommand\SWruled[4]{\nointerlineskip\hbox{\hskip#3\color{#1}\vrule height#2 width\dimexpr#4\relax}\nointerlineskip}
\newcommand\SWfield[3]{\vtop{\hsize=#1\relax#2#3}}
\newcommand\SWblank[3]{\hbox to#1{#2\hskip6bp\leaders\hrule height#3\hfill}}
\newcommand\SWsplit[1]{\setbox\SWleftbox=\vsplit\SWbox to#1\relax\setbox\SWleftbox=\vbox{\unvbox\SWleftbox}}
\newcommand\SWtick[2]{{\setlength\fboxsep{0bp}\setlength\fboxrule{#2}\fbox{\vrule height#1 width0bp\hskip#1}}}

\newcounter{SWline}
\newcommand\SWline[1]{\vbox to\SWlineheight{\vfil\hrule height\SWlineweight width#1}}
\newcommand\SWlineheight{24bp}
\newcommand\SWlineweight{0.7bp}
\newcommand\SWlinecolor{black}
\newcommand\SWdrawline[1]{\hbox{\hskip#1\color{\SWlinecolor}\SWline{\SWlinewidth}}}
\newcommand\SWlinewidth{\textwidth}
\newcommand\SWlines[2]{\setcounter{SWline}{0}\loop\ifnum\value{SWline}<#1\relax\stepcounter{SWline}\nointerlineskip\nobreak\SWdrawline{#2}\ifnum\value{SWline}<3\nobreak\else\ifnum\value{SWline}=\numexpr#1-1\relax\nobreak\else\penalty0\fi\fi\repeat}
\newcommand\SWheldlines[1]{\dimexpr\SWlineheight*\ifnum#1>3 3\else#1\fi\relax}

\newcounter{SWquestion}
\newcounter{SWpart}[SWquestion]
\newcommand\SWpartlabel{}
\newcommand\SWpartmarks{1}
\newcommand\SWpartlines{0}
\newif\ifSWworking
\newif\ifSWdrawing
\newif\ifSWwide
\newif\ifSWfirst
\define@key{swpart}{label}{\gdef\SWpartlabel{#1}}
\define@key{swpart}{marks}{\gdef\SWpartmarks{#1}}
\define@key{swpart}{lines}{\gdef\SWpartlines{#1}}
\define@key{swpart}{working}[true]{\csname SWworking#1\endcsname}
\define@key{swpart}{drawing}[true]{\csname SWdrawing#1\endcsname}
\define@key{swpart}{wide}[true]{\csname SWwide#1\endcsname}
\newcommand\SWreadpart[1]{\stepcounter{SWpart}\SWworkingfalse\SWdrawingfalse\SWwidefalse\xdef\SWpartlabel{\alph{SWpart}}\gdef\SWpartmarks{1}\gdef\SWpartlines{0}\setkeys{swpart}{#1}\SWnotepart{\theSWquestion}{\SWpartlabel}{\SWpartmarks}\ifnum\value{SWpart}=1 \ifSWstemmed\SWfirstfalse\else\SWfirsttrue\fi\else\SWfirstfalse\fi}
\newif\ifSWstemmed
\let\part\relax

\newcommand\SWtopic{}
\newenvironment{question}[1]{\par\stepcounter{SWquestion}\gdef\SWtopic{#1}\global\SWstemmedfalse\SWnotetopic{\theSWquestion}{#1}\SWquestionbegin\ignorespaces}{\par\SWquestionend}
\newenvironment{stem}{\SWopenbox{\SWstemwidth}\ignorespaces}{\SWclosebox\SWstem\aftergroup\SWstemdone}
\newcommand\SWstemdone{\global\SWstemmedtrue\par}
\newenvironment{part}[1][]{\SWreadpart{#1}\SWopenbox{\SWpartwidth}\ignorespaces}{\SWclosebox\SWpart}
\newenvironment{source}[1]{\par\SWtext\SWragged\SWsourcebegin{#1}}{\par\SWsourceend}
\newcommand\SWsourcegap{8bp}

\newcounter{SWchoice}
\newbox\SWchoicebox
\newdimen\SWchoicemax
\newif\ifSWchoicepairs
\newcommand\SWchoicelist{}
\newcommand\SWchoiceindent{40bp}
\newenvironment{choices}{\SWendtext\setcounter{SWchoice}{0}\SWchoicemax=\z@\gdef\SWchoicelist{}}{\par\SWsetchoices}
\newcommand\choice[1]{\stepcounter{SWchoice}\setbox\SWchoicebox=\hbox{\SWtext#1}\ifdim\wd\SWchoicebox>\SWchoicemax\SWchoicemax=\wd\SWchoicebox\fi\edef\SWletter{\Alph{SWchoice}}\expandafter\g@addto@macro\expandafter\SWchoicelist\expandafter{\expandafter\SWchoiceslot\expandafter{\SWletter}{#1}}\ignorespaces}
\newif\ifSWchoiceleft
\newcommand\SWsetchoices{\ifSWchoicepairs\ifdim\dimexpr\SWchoicemax+\SWchoiceindent\relax<.5\hsize\else\SWchoicepairsfalse\fi\fi\SWchoicelefttrue\SWchoicelist\ifSWchoicepairs\ifSWchoiceleft\else\hfil\egroup\fi\fi}
\newcommand\SWchoiceslot[2]{\ifSWchoicepairs\ifSWchoiceleft\hbox to\hsize\bgroup\fi\vtop{\SWsetwidth{.5\hsize}\SWchoice{#1}{#2}}\ifSWchoiceleft\SWchoiceleftfalse\else\egroup\SWchoicelefttrue\fi\else\SWchoice{#1}{#2}\fi}

\newcommand\tablecaption[1]{\SWendtext\SWtablecaption{#1}\nobreak}
\NewTblrEnviron{datatable}
\newcommand\SWtablegap{10bp}
\AddToHook{env/datatable/before}{\par\nobreak}
\newcommand\SWtableend{}
\AddToHook{env/datatable/after}{\par\SWtableend\vskip\SWtablegap}
\SetTblrInner[datatable]{width=\linewidth,rowsep=4bp,colsep=5bp,baseline=T}

\newcommand\SWcodesize{8.6}
\newcommand\SWcodefont{\SWmono\SWfs{\SWcodesize}{1.4}}
\newcommand\SWcodenumber{\color{black}}
\newcommand\SWcodebegin{}
\newcommand\SWcodeend{}
\newcommand\SWcoderow[2]{\hbox{#2}}
\newcommand\SWcodeline[2]{\nointerlineskip\SWcoderow{#1}{\hbox to\SWdim{26}{\hfil{\SWcodenumber\SWfs{7.4}{1.4}\SWmono#1}\hskip\SWdim{8}}\vtop{\SWsetwidth{\dimexpr\hsize-\SWdim{34}\relax}\SWragged\hangindent\SWdim{12}\SWcodefont\strut#2\SWendtext}}\penalty50 }
\newif\ifSWloose
\newcommand\SWlooseindent{0bp}
\newcommand\SWloosewidth{\textwidth}
\newenvironment{listing}[1]{\SWendtext\ifSWloose\SWopenbox{\SWloosewidth}\everypar={}\fi\SWcodetitle{#1}\nobreak\SWcodebegin\directlua{setandmark.readlisting()}}{\par\nointerlineskip\SWcodeend\ifSWloose\SWclosebox\SWneed{60bp}\SWemit{\SWlooseindent}\fi}

\newenvironment{answer}[2][]{\SWreadpart{#1}\SWloosetrue\SWanswer{#2}}{\par\SWanswerend}
\newcommand\credit[2]{\par\SWcredit{#1}{#2}}
\newcommand\guide[1]{\par\SWguide{#1}}
\newcommand\deny[1]{\par\SWdeny{#1}}
\newcommand\level[3]{\par\SWlevel{#1}{#2}{#3}}
\providecommand\SWanswerend{}
\newenvironment{modelanswer}{\par\SWopenbox{\SWmodelwidth}\parskip=5bp}{\SWclosebox\SWmodel}
\newcommand\SWnumber{\theSWquestion\SWpartlabel}

\renewcommand\maketitle{\ifSWscheme\SWschemehead\else\SWpaperhead\fi}
\hfuzz=1pt
\pagestyle{empty}
\raggedbottom
\topskip=0pt
\maxdepth=0pt
\clubpenalty=10000
\widowpenalty=10000
\lineskip=0pt
\AtBeginDocument{\SWtext\SWragged\nointerlineskip}
\RequirePackage{setandmark-\SWdesign}
