setandmark = { parts = {}, questions = {}, marks = {} }

local sw = setandmark

function sw.part(q, label, marks)
  table.insert(sw.parts, { q = q, label = label, marks = marks })
  sw.questions[q] = sw.questions[q] or { topic = "", marks = 0 }
  sw.questions[q].marks = sw.questions[q].marks + marks
end

function sw.topic(q, topic)
  sw.questions[q] = sw.questions[q] or { topic = "", marks = 0 }
  sw.questions[q].topic = topic
end

function sw.total()
  local sum = 0
  for _, p in ipairs(sw.parts) do sum = sum + p.marks end
  return sum
end

function sw.eachpart(command)
  for _, p in ipairs(sw.parts) do
    tex.sprint(string.format("%s{%d}{%s}{%d}", command, p.q, p.label, p.marks))
  end
end

function sw.eachquestion(command, minutes)
  local total, sofar = math.max(1, sw.total()), 0
  for q, entry in ipairs(sw.questions) do
    sofar = sofar + entry.marks
    local by = math.max(1, math.floor(minutes * sofar / total + 0.5))
    tex.sprint(string.format("%s{%d}{%s}{%d}{%d}", command, q, entry.topic, entry.marks, by))
  end
end

function sw.eachtopic(command)
  local total, order, marks = math.max(1, sw.total()), {}, {}
  for _, entry in ipairs(sw.questions) do
    if not marks[entry.topic] then table.insert(order, entry.topic) end
    marks[entry.topic] = (marks[entry.topic] or 0) + entry.marks
  end
  for _, topic in ipairs(order) do
    tex.sprint(string.format("%s{%s}{%d}{%d}", command, topic, marks[topic], math.floor(100 * marks[topic] / total + 0.5)))
  end
end

function sw.finish(q, minutes)
  local total, sofar = math.max(1, sw.total()), 0
  for i, entry in ipairs(sw.questions) do
    sofar = sofar + entry.marks
    if i == q then tex.sprint(math.max(1, math.floor(minutes * sofar / total + 0.5))) end
  end
end

function sw.colour(q, count)
  local seen, order = {}, 0
  for i, entry in ipairs(sw.questions) do
    if not seen[entry.topic] then
      seen[entry.topic] = order
      order = order + 1
    end
    if i == q then return seen[entry.topic] % count + 1 end
  end
  return (q - 1) % count + 1
end

function sw.share(q)
  local total = math.max(1, sw.total())
  tex.sprint(math.floor(100 * (sw.questions[q] or { marks = 0 }).marks / total + 0.5))
end

function sw.of(q)
  tex.sprint((sw.questions[q] or { marks = 0 }).marks)
end

function sw.count()
  tex.sprint(#sw.questions)
end

function sw.before(q)
  local sum = 0
  for i = 1, q - 1 do sum = sum + (sw.questions[i] or { marks = 0 }).marks end
  return sum
end

local function partsof(q)
  local own = {}
  for _, p in ipairs(sw.parts) do
    if p.q == q then table.insert(own, p) end
  end
  return own
end

function sw.strip(q, width, command)
  local own, sum = partsof(q), 0
  local whole = math.max(1, (sw.questions[q] or { marks = 1 }).marks)
  for _, p in ipairs(own) do sum = sum + math.max(p.marks, whole / 12) end
  for i, p in ipairs(own) do
    tex.sprint(string.format("%s{%d}{%s}{%.3f}", command, i, #own > 1 and p.label or "", width * math.max(p.marks, whole / 12) / sum))
  end
end

local pigments = { "1F3F94", "D5402B", "1E7A62", "D99A1C", "7A3E8E", "2489B5", "C23A73", "6F7424" }

function sw.paint(q, i, n)
  local colour = pigments[(q - 1) % #pigments + 1]
  local own = n or #partsof(q)
  local amount = own > 1 and (i - 1) / (own - 1) * 0.68 or 0
  local light, hex = 0, ""
  for c, weight in ipairs({ 0.2126, 0.7152, 0.0722 }) do
    local v = tonumber(colour:sub(c * 2 - 1, c * 2), 16)
    v = math.floor(v + (255 - v) * amount + 0.5)
    hex = hex .. string.format("%02X", v)
    v = v / 255
    light = light + weight * (v <= 0.04045 and v / 12.92 or ((v + 0.055) / 1.055) ^ 2.4)
  end
  tex.sprint(string.format("\\definecolor{paint}{HTML}{%s}\\definecolor{onpaint}{HTML}{%s}", hex, light > 0.24 and "1A1A1A" or "FFFFFF"))
end

function sw.staves(count, command)
  local groups = math.ceil(count / 5)
  for g = 1, groups do
    local size = count // groups + (g <= count % groups and 1 or 0)
    for i = 1, size do
      tex.sprint(string.format("%s{%d}{%d}{%d}", command, i == 1 and 1 or 0, g == groups and 1 or 0, g))
    end
  end
end

function sw.melody(width)
  local n = #sw.questions
  if n == 0 then return end
  local low, high = math.huge, 0
  for _, q in ipairs(sw.questions) do
    low, high = math.min(low, q.marks), math.max(high, q.marks)
  end
  local start, space = 44, 11
  local step = (width - start - 9) / n
  local out = {}
  local function put(...) out[#out + 1] = string.format(...) end
  put("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,-38) rectangle (%.2f,86);", width)
  for i = 0, 4 do put("\\draw[line width=.8bp] (0,%d)--(%.2f,%d);", i * space, width, i * space) end
  put("\\Clef")
  for i, q in ipairs(sw.questions) do
    local pitch = high == low and 4 or math.floor((q.marks - low) / (high - low) * 8 + 0.5)
    local x, y = start + step * (i - 0.5), space * 4 - pitch * space / 2
    local side = pitch < 4 and 1 or -1
    local edge = i == n and width - 8 or start + step * i
    put("\\fill[shift={(%.2f,%.2f)},rotate=20] (0,0) ellipse (6.9bp and 4.9bp);", x, y)
    put("\\draw[line width=1.2bp] (%.2f,%.2f)--(%.2f,%.2f);", x + side * 6.2, y - side * 1.6, x + side * 6.2, y - side * 35)
    put("\\draw[line width=.8bp] (%.2f,0)--(%.2f,44);", edge, edge)
    put("\\Notename{%.2f}{%s}{%s}", x, (n <= 7 and "Question " or "") .. i, n <= 7 and q.marks .. (q.marks == 1 and " mark" or " marks") or q.marks)
  end
  put("\\draw[line width=4bp] (%.2f,-.4)--(%.2f,44.4);\\end{tikzpicture}", width - 2, width - 2)
  tex.sprint(table.concat(out))
end

function sw.crowded()
  tex.sprint((#sw.questions > 8 or sw.total() > 80) and 1 or 0)
end

function sw.dots(n, across, size, gap, last, colour)
  local step, rows = size + gap, math.ceil(n / across)
  local wide = math.min(n, across) * step
  local out = { string.format("\\begin{tikzpicture}[x=1bp,y=-1bp,baseline=%.2fbp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);", -size * 0.86, wide, rows * step) }
  for i = 0, n - 1 do
    local line = i // across
    local short = last == 1 and line == rows - 1 and math.min(n, across) - (n - line * across) or 0
    out[#out + 1] = string.format("\\draw[fill=%s,line width=1.1bp] (%.2f,%.2f) circle (%.2f);", colour, (i % across + short) * step + step / 2, line * step + size / 2, size / 2 - 0.6)
  end
  out[#out + 1] = "\\end{tikzpicture}"
  tex.sprint(table.concat(out))
end

local function shares(items)
  local total, sofar, out = 0, 0, {}
  for _, item in ipairs(items) do total = total + item.marks end
  total = math.max(1, total)
  for i, item in ipairs(items) do
    out[i] = { name = item.name, from = sofar / total, to = (sofar + item.marks) / total }
    sofar = sofar + item.marks
  end
  return out
end

local function hours(split)
  local items = {}
  if split and #sw.questions == 1 and #sw.parts > 1 then
    for i, p in ipairs(sw.parts) do items[i] = { name = p.label, marks = p.marks } end
  else
    for i, q in ipairs(sw.questions) do items[i] = { name = tostring(i), marks = q.marks } end
  end
  return shares(items)
end

local function onclock(mid, r, turn)
  local angle = (turn - 0.25) * 2 * math.pi
  return mid + r * math.cos(angle), mid + r * math.sin(angle)
end

local function slice(mid, r, from, to, colour)
  if to - from > 0.999 then return string.format("\\fill[%s] (%.2f,%.2f) circle (%.2f);", colour, mid, mid, r) end
  local a, b = (from - 0.25) * 360, (to - 0.25) * 360
  return string.format("\\fill[%s] (%.2f,%.2f)--++(%.3f:%.2f) arc[start angle=%.3f,end angle=%.3f,radius=%.2f]--cycle;", colour, mid, mid, a, r, a, b, r)
end

local function spoke(mid, inner, outer, turn, width, colour)
  local x1, y1 = onclock(mid, inner, turn)
  local x2, y2 = onclock(mid, outer, turn)
  return string.format("\\draw[%s,line width=%.2fbp] (%.2f,%.2f)--(%.2f,%.2f);", colour, width, x1, y1, x2, y2)
end

function sw.clock(size, minutes)
  local all = hours(true)
  local s, mid = size / 268, size / 2
  local rim = mid - 17
  local inside = rim - 4 * s
  local out = { string.format("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);", size, size) }
  local function put(text) out[#out + 1] = text end
  for i, t in ipairs(all) do
    if i % 2 == 0 and not (#all % 2 == 1 and i == #all) then put(slice(mid, inside, t.from, t.to, "tint")) end
  end
  for m = 0, minutes - 1, minutes <= 75 and 1 or 5 do put(spoke(mid, inside - 6 * s, inside, m / minutes, s, "ink")) end
  for _, t in ipairs(all) do put(spoke(mid, inside - 15 * s, inside, t.from, 4 * s, "ink")) end
  put(string.format("\\draw[ink,line width=%.2fbp] (%.2f,%.2f) circle (%.2f);", 8 * s, mid, mid, rim))
  put(spoke(mid, 0, inside - 34 * s, 0, 4 * s, "red"))
  put(string.format("\\fill[red] (%.2f,%.2f) circle (%.2f) (%.2f,%.2f) circle (%.2f);", mid, mid - inside + 41 * s, 9 * s, mid, mid, 7 * s))
  for _, t in ipairs(all) do
    local arc = (t.to - t.from) * math.pi * 2
    local large = math.min(27 * s, math.max(9, arc * inside * 0.62 * 0.62))
    local x, y = onclock(mid, inside * 0.68, (t.from + t.to) / 2)
    put(string.format("\\node[anchor=base,inner sep=0,font=\\Heavy\\SWfx{%.2f}{1}] at (%.2f,%.2f) {%s};", large, x, y + large * 0.35, t.name))
    if arc * mid > 15 then
      local ox, oy = onclock(mid, rim + 4 * s + 8, t.from)
      local start = math.floor(t.from * minutes + 0.5)
      put(string.format("\\node[anchor=base,inner sep=0,font=\\SWfx{9.4}{1}] at (%.2f,%.2f) {%d};", ox, oy + 3.3, start == 0 and minutes or start))
    end
  end
  put("\\end{tikzpicture}")
  tex.sprint(table.concat(out))
end

function sw.dial(q, size)
  local t = hours()[q] or { from = 0, to = 1 }
  local mid = size / 2
  local rim = mid - 2
  local out = { string.format("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);", size, size) }
  if t.from > 0 then out[#out + 1] = slice(mid, rim, 0, t.from, "tint") end
  if t.to > t.from then out[#out + 1] = slice(mid, rim, t.from, t.to, "red") end
  for i = 0, 11 do out[#out + 1] = spoke(mid, rim - (i % 3 == 0 and 6 or 4), rim, i / 12, i % 3 == 0 and 1.6 or 0.8, "ink") end
  out[#out + 1] = string.format("\\draw[ink,line width=3bp] (%.2f,%.2f) circle (%.2f);\\end{tikzpicture}", mid, mid, rim)
  tex.sprint(table.concat(out))
end

function sw.timing(q, minutes)
  local t = hours()[q] or { from = 0, to = 1 }
  local start, finish = math.floor(t.from * minutes + 0.5), math.floor(t.to * minutes + 0.5)
  if start == 0 then tex.sprint(string.format("Start straight away, finish by %d minutes.", finish)) else tex.sprint(string.format("Start at %d minutes, finish by %d.", start, finish)) end
end

local pairings = { { "jade", "blush" }, { "ink", "gold" }, { "blush", "ink" }, { "gold", "jade" }, { "ink", "blush" }, { "jade", "gold" } }
local turned = { [0] = { 0, 0 }, { 1, 0 }, { 1, 1 }, { 0, 1 } }

local function motif(out, q, x, y, s, turn)
  local i = q - 1
  local pair = pairings[(i + i // 24) % #pairings + 1]
  local ground, figure, kind = pair[1], pair[2], i % 8
  local function put(colour, ...) out[#out + 1] = "\\fill[" .. colour .. "] " .. string.format(...) .. ";" end
  local function box(colour, bx, by, w, h) put(colour, "(%.3f,%.3f) rectangle (%.3f,%.3f)", bx, by, bx + w, by + h) end
  local function quarter(colour, r, corner)
    put(colour, "(%.3f,%.3f)--++(%d:%.3f) arc[start angle=%d,end angle=%d,radius=%.3f]--cycle", x + turned[corner][1] * s, y + turned[corner][2] * s, corner * 90, r, corner * 90, corner * 90 + 90, r)
  end
  local function half(side)
    local at = ({ [0] = { x + s / 2, y }, { x + s, y + s / 2 }, { x + s / 2, y + s }, { x, y + s / 2 } })[side]
    put(figure, "(%.3f,%.3f) ++(%d:%.3f) arc[start angle=%d,end angle=%d,radius=%.3f]--cycle", at[1], at[2], side * 90, s / 2, side * 90, side * 90 + 180, s / 2)
  end
  box(ground, x, y, s + 0.3, s + 0.3)
  if kind == 0 then quarter(figure, s, turn)
  elseif kind == 1 then half(turn) half((turn + 2) % 4)
  elseif kind == 2 then put(figure, "(%.3f,%.3f) circle (%.3f)", x + s / 2, y + s / 2, s * 0.36)
  elseif kind == 3 then quarter(figure, s, turn) quarter(ground, s * 0.66, turn) quarter(figure, s * 0.33, turn)
  elseif kind == 4 then
    local function corner(n) return string.format("(%.3f,%.3f)", x + turned[n % 4][1] * s, y + turned[n % 4][2] * s) end
    put(figure, "%s--%s--%s--cycle", corner(turn), corner(turn + 1), corner(turn + 2))
  elseif kind == 5 then for corner = 0, 3 do quarter(figure, s / 2, corner) end
  elseif kind == 6 then
    for n = 0, 1 do
      if turn % 2 == 1 then box(figure, x + s * (0.5 * n + 0.125), y, s / 4, s) else box(figure, x, y + s * (0.5 * n + 0.125), s, s / 4) end
    end
  else
    half(turn)
    put(ground == "ink" and "gold" or ground, "(%.3f,%.3f) circle (%.3f)", x + s / 2, y + s / 2, s * 0.13)
  end
end

function sw.tile(q, size)
  local out = { string.format("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);\\clip (0,0) rectangle (%.2f,%.2f);", size, size, size, size) }
  motif(out, q, 0, 0, size, 0)
  tex.sprint(table.concat(out) .. "\\end{tikzpicture}")
end

function sw.wall(across, down, size)
  local cells, total = across * down, math.max(1, sw.total())
  local out = { string.format("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);", across * size, down * size) }
  local sofar, cell = 0, 0
  for q, entry in ipairs(sw.questions) do
    sofar = sofar + entry.marks
    while cell < math.floor(sofar / total * cells + 0.5) do
      local row, column = cell // across, cell % across
      motif(out, q, column * size, row * size, size, (row * 2 + column) % 4)
      cell = cell + 1
    end
  end
  tex.sprint(table.concat(out) .. "\\end{tikzpicture}")
end

function sw.words(list, command)
  for word in list:gmatch("[^,]+") do tex.sprint(command .. "{" .. word:gsub("^%s+", ""):gsub("%s+$", "") .. "}") end
end

function sw.clip(text, limit)
  if utf8.len(text) > limit then text = text:sub(1, utf8.offset(text, limit) - 1):gsub("%s+%S*$", "") .. "…" end
  tex.sprint(text)
end

function sw.fit(text, steps, smallest)
  local length = utf8.len(text) or #text
  for limit, size in steps:gmatch("(%d+):([%d%.]+)") do
    if length <= tonumber(limit) then return tex.sprint(size) end
  end
  tex.sprint(smallest)
end

function sw.shift(box, amount)
  local list = tex.box[box].list
  for n in node.traverse(list) do
    if n.id == node.id("hlist") or n.id == node.id("vlist") then n.shift = n.shift + amount end
  end
end

function sw.position(key, page, y)
  sw.marks[key] = { page = page, y = y / 65781.76 }
end

function sw.where(key)
  return sw.marks[key]
end

function sw.track(page, top, bottom, command)
  local last = sw.marks["end"]
  for q = 1, #sw.questions do
    local from, to = sw.marks["q" .. q], sw.marks["q" .. (q + 1)] or last
    if from and to and from.page <= page and to.page >= page then
      local y1 = from.page == page and 841.89 - from.y or top
      local y2 = to.page == page and 841.89 - to.y or bottom
      if y2 > y1 then tex.sprint(string.format("%s{%d}{%.2f}{%.2f}", command, q, y1, y2)) end
    end
  end
end

function sw.route(minutes, width)
  local n = #sw.questions
  if n < 2 then return end
  local per = n <= 3 and n or n <= 8 and 4 or 5
  local step, rowh, r = width / per, 104, 20
  local function at(i)
    local row, col = i // per, i % per
    return step * ((row % 2 == 1 and per - 1 - col or col) + 0.5), 16 + row * rowh, row
  end
  local out = {}
  local function put(...) out[#out + 1] = string.format(...) end
  put("\\begin{tikzpicture}[x=1bp,y=-1bp]\\useasboundingbox (0,0) rectangle (%.2f,%.2f);", width, math.ceil(n / per) * rowh - 14)
  for i = 0, n - 2 do
    local x1, y1, row1 = at(i)
    local x2, y2, row2 = at(i + 1)
    local colour = "route" .. sw.colour(i + 1, 6)
    if row1 == row2 then
      put("\\draw[%s,line width=9bp] (%.2f,%.2f)--(%.2f,%.2f);", colour, x1, y1, x2, y2)
    else
      local edge = x1 + (row1 % 2 == 1 and -1 or 1) * (step / 2 - 6)
      put("\\draw[%s,line width=9bp,rounded corners=%dbp] (%.2f,%.2f)--(%.2f,%.2f)--(%.2f,%.2f)--(%.2f,%.2f);", colour, r, x1, y1, edge, y1, edge, y2, x2, y2)
    end
  end
  local total, sofar = math.max(1, sw.total()), 0
  for i = 0, n - 1 do
    local x, y = at(i)
    local entry = sw.questions[i + 1]
    sofar = sofar + entry.marks
    put("\\Mapstop{%.2f}{%.2f}{%d}{%s}{%d}{%d}{%.2f}", x, y, i + 1, entry.topic, entry.marks, math.max(1, math.floor(minutes * sofar / total + 0.5)), step - 16)
  end
  put("\\end{tikzpicture}")
  tex.sprint(table.concat(out))
end

local lines

local function reader(line)
  if line:match("^%s*\\end{listing}") then
    luatexbase.remove_from_callback("process_input_buffer", "setandmark.listing")
    return "\\directlua{setandmark.printlisting()}" .. line
  end
  table.insert(lines, line)
  return ""
end

function sw.readlisting()
  lines = {}
  luatexbase.add_to_callback("process_input_buffer", reader, "setandmark.listing")
end

function sw.printlisting()
  for i, line in ipairs(lines) do
    local text = line:gsub("\t", "    "):gsub("^ +", function(gap) return ("\u{A0}"):rep(#gap) end):gsub("  +", function(gap) return ("\u{A0}"):rep(#gap) end)
    tex.sprint("\\SWcodeline{" .. i .. "}{")
    tex.sprint(-2, text)
    tex.sprint("}")
  end
end

luaotfload.add_fallback("setandmarksymbols", { "[fonts/DejaVuSans.ttf]:mode=node;" })
luaotfload.add_fallback("setandmarksymbolsbold", { "[fonts/DejaVuSans-Bold.ttf]:mode=node;", "[fonts/DejaVuSans.ttf]:mode=node;" })
luaotfload.add_fallback("setandmarkmono", { "[fonts/DejaVuSansMono.ttf]:mode=node;" })
