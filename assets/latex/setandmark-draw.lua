local art = require("setandmark-art")
local sw = setandmark

local plain = {}
for base, marked in pairs({ A = "ÀÁÂÃÄÅĀàáâãäåā", C = "ÇĆČçćč", E = "ÈÉÊËĒèéêëē", I = "ÌÍÎÏĪìíîïī", N = "ÑŃñń", O = "ÒÓÔÕÖŌòóôõöō", U = "ÙÚÛÜŪùúûüū", Y = "ÝŸýÿ", S = "ŠŚšś", Z = "ŽŹžź" }) do
  for _, code in utf8.codes(marked) do plain[utf8.char(code)] = base end
end
plain["’"], plain["‘"], plain["–"], plain["—"] = "'", "'", "-", "-"

local function wordsof(title)
  local words = {}
  local text = title:gsub("\\", ""):gsub(utf8.charpattern, function(c) return #c > 1 and (plain[c] or "") or nil end):upper()
  for word in text:gsub("[^%w'&?!: %-]", ""):gmatch("%S+") do words[#words + 1] = word end
  return words
end

local function outline(title, minutes)
  local questions = {}
  for q, entry in ipairs(sw.questions) do questions[q] = { marks = entry.marks, parts = {} } end
  for _, p in ipairs(sw.parts) do table.insert(questions[p.q].parts, p.marks) end
  return { title = title, minutes = minutes, questions = questions }
end

local operators = { M = "m", L = "l", C = "c", Z = "h" }

local function rgb(hex)
  local parts = {}
  for i = 2, 6, 2 do parts[#parts + 1] = string.format("%.4f", tonumber(hex:sub(i, i + 1), 16) / 255) end
  return table.concat(parts, " ")
end

local drawings = {}

local function drawing(a)
  local out = { string.format("q 1 0 0 -1 0 %.3f cm", a.height) }
  for _, shape in ipairs(a.shapes) do
    local path = {}
    for operator, numbers in shape.d:gmatch("([MLCZ])([^MLCZ]*)") do path[#path + 1] = numbers:gsub("^%s+", "") .. " " .. operators[operator] end
    if #path > 0 then
      if shape.fill then out[#out + 1] = rgb(shape.fill) .. " rg" end
      if shape.stroke then out[#out + 1] = rgb(shape.stroke) .. " RG " .. string.format("%.3f w", shape.width or 1) end
      out[#out + 1] = table.concat(path, " ")
      out[#out + 1] = shape.fill and shape.stroke and "B" or shape.stroke and "S" or "f"
    end
  end
  out[#out + 1] = "Q"
  drawings[#drawings + 1] = table.concat(out, "\n")
  return string.format("\\directlua{setandmark.ink(%d)}", #drawings)
end

function sw.ink(n)
  local literal = node.new("whatsit", "pdf_literal")
  literal.mode = 0
  literal.data = drawings[n]
  node.write(literal)
end

local function lettering(a)
  local out = {}
  for _, l in ipairs(a.letters or {}) do
    local anchor = l.anchor or "middle"
    out[#out + 1] = string.format(
      "\\rlap{\\hskip%.3fbp\\smash{\\raise%.3fbp\\hbox to0bp{%s\\SWfx{%.3f}{1}%s\\color[HTML]{%s}%s%s}}}",
      l.x, a.height - l.y, anchor == "start" and "" or "\\hss", l.size, l.heavy and "\\SWartheavy" or "", l.fill:sub(2),
      l.text:gsub("[\\&#$%%^_{}~]", function(c) return "\\char" .. c:byte() .. "{}" end), anchor == "end" and "" or "\\hss")
  end
  return table.concat(out)
end

function sw.paint(title, minutes, choose)
  if #sw.questions == 0 then return end
  local a, over = choose(art, outline(title, minutes), wordsof(title))
  tex.sprint(string.format("\\hbox to%.3fbp{\\vrule height%.3fbp width0bp%s%s%s\\hss}", a.width, a.height, drawing(a), lettering(a), over and drawing(over) or ""))
end

function sw.many()
  return #sw.questions
end

function sw.flaps(number, w, h, ink)
  sw.paint("", 1, function(a)
    local board = a:flaps(string.format("%02d", number), w, h, "#" .. ink, 2)
    return board, a:creases(board, 1)
  end)
end
