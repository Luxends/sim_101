const ORNEKLER = [
{ konu: 'Math', ad: 'Function graph', not: 'Pinch the graph to change the range', gor: [{ f: ['wave'] }], kod: `a = 1 ~ 0.1..5
b = 0 ~ -5..5

def wave(x):
    return sin(a*x) + b
` },
{ konu: 'Math', ad: 'Derivative', not: 'Numerical, worse as h grows', gor: [{ f: ['f', 'slope'] }], kod: `h = 0.5 ~ 0.01..2

def f(x):
    return x**3/50 - x

def slope(x):
    return (f(x+h) - f(x)) / h
` },
{ konu: 'Math', ad: 'Random walk', not: 'Five walkers', kod: `colors = [color.blue, color.orange, color.green, color.purple, color.pink]
walkers = [circle(0, 0, r=0.4, trail=True, color=c) for c in colors]

loop:
    for w in walkers:
        w.x += random(-0.5, 0.5)
        w.y += random(-0.5, 0.5)
    if t > 10:
        break
` },
{ konu: 'Math', ad: 'Estimating pi', not: 'Monte Carlo', gor: [{ x: 'n', e: ['estimate', 'pi'] }], kod: `inside = 0
n = 0
loop:
    repeat 20:
        n += 1
        if random()**2 + random()**2 < 1:
            inside += 1
    estimate = 4 * inside / n
    if n >= 10000:
        print("pi ≈", estimate)
        break
` },
{ konu: 'Chance', ad: 'Gambler', not: 'Win or lose one, until broke', gor: [{ e: ['money'] }], kod: `money = 10 ~ 1..50
luck = 0.5 ~ 0.3..0.7

loop:
    if random() < luck:
        money += 1
    else:
        money -= 1
    if money == 0 or t > 20:
        break
` },
{ konu: 'Chance', ad: 'Dice sums', not: 'Why 7 comes up most', kod: `counts = [0] * 13
bars = [box(k, 0, 0.8, 0) for k in range(13)]

loop:
    a = randint(1, 6)
    b = randint(1, 6)
    counts[a + b] += 1
    for k in range(13):
        bars[k].h = counts[k] / 10
        bars[k].y = counts[k] / 20
    if t > 10:
        break
` },
{ konu: 'Algorithms', ad: 'Bubble sort', not: 'One comparison per step', kod: `n = 16
a = [randint(1, 12) for k in range(n)]
bars = [box(k, a[k]/2, 0.8, a[k]) for k in range(n)]
i = 0
end = n - 1
swaps = 0

loop:
    rate(30)
    if a[i] > a[i+1]:
        a[i], a[i+1] = a[i+1], a[i]
        swaps += 1
    for k in range(n):
        bars[k].h = a[k]
        bars[k].y = a[k] / 2
    i += 1
    if i >= end:
        i = 0
        end -= 1
    if end == 0:
        print("done after", swaps, "swaps")
        break
` },
{ konu: 'Algorithms', ad: 'Collatz', not: 'Halve it or triple it plus one', gor: [{ e: ['n'] }], kod: `n = 27 ~ 1..100
steps = 0

while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3*n + 1
    steps += 1

print(steps, "steps")
` },
{ konu: 'Growth', ad: 'Rabbits and foxes', not: 'Two populations', gor: [{ e: ['rabbits', 'foxes'] }], kod: `birth = 1 ~ 0.2..2
hunt = 0.1 ~ 0.02..0.3
rabbits = 40
foxes = 9
dt = 0.01

loop:
    eaten = hunt * rabbits * foxes
    rabbits += (birth * rabbits - eaten) * dt
    foxes += (0.2 * eaten - 1.5 * foxes) * dt
` },
{ konu: 'Growth', ad: 'Epidemic', not: 'Dots pass it on by touch', gor: [{ e: ['sick'] }], kod: `spread = 0.3 ~ 0..1
people = [circle(random(-10, 10), random(-10, 10), r=0.3) for k in range(60)]
for p in people:
    p.days = 0
    p.sick = False
people[0].sick = True

loop:
    sick = 0
    for p in people:
        p.x = min(10, max(-10, p.x + random(-0.3, 0.3)))
        p.y = min(10, max(-10, p.y + random(-0.3, 0.3)))
        if p.sick:
            sick += 1
            p.days += dt
            p.color = color.orange
            for q in people:
                if q.days == 0 and collide(p, q) and random() < spread:
                    q.sick = True
            if p.days > 4:
                p.sick = False
                p.color = color.blue
    if sick == 0:
        break
` },
{ konu: 'Games', ad: 'Jump', not: 'Play with the on-screen button', kod: `g = 30 ~ 5..80
power = 12 ~ 5..20
vy = 0
score = 0
ground = line(-6, -0.5, 6, -0.5)
player = circle(-3, 0)
block = box(6, 0, 0.6, 1, color=color.orange)
label1 = text(0, 4, "0")

loop:
    if pressed("jump") and player.y == 0:
        vy = power
    vy -= g * dt
    player.y = max(0, player.y + vy * dt)
    block.x -= 6 * dt
    if block.x < -6:
        block.x = 6
        score += 1
        label1.text = str(score)
    if collide(player, block):
        label1.text = f"Game over: {score}"
        break
` },
{ konu: 'Games', ad: 'Smooth follow', not: 'Touch the scene, the ball follows', kod: `speed = 5 ~ 1..20
scene.range = 5
target = circle(3, 2, r=0.2, color=color.orange)
ball = circle(0, 0)

loop:
    if touch.down:
        target.pos = (touch.x, touch.y)
    # same speed at any frame rate
    k = 1 - exp(-speed * dt)
    ball.pos += (target.pos - ball.pos) * k
` },
{ konu: 'Mechanics', ad: 'Free fall', not: 'A bouncing ball', gor: [{ e: ['ball.y'] }], kod: `g = 9.8 ~ 1..25
bounce = 0.8 ~ 0..1

v = 0
ball = circle(0, 10, r=0.5)
ground = line(-5, 0, 5, 0)

loop:
    v -= g * dt
    ball.y += v * dt
    if ball.y < 0.5:
        ball.y = 0.5
        v = -bounce * v
` },
{ konu: 'Mechanics', ad: 'Projectile', not: 'With and without air drag', kod: `angle = 45 ~ 5..85
speed = 20 ~ 5..40
drag = 0.02 ~ 0..0.1
dt = 0.02

a = radians(angle)
ground = line(0, 0, 45, 0)
ball1 = circle(0, 0, r=0.6, trail=True, color=color.blue)
ball2 = circle(0, 0, r=0.6, trail=True, color=color.orange)
v1 = v2 = vec(speed*cos(a), speed*sin(a))
g = vec(0, -9.8)

loop:
    if ball1.y >= 0:
        v1 += (g - drag * mag(v1) * v1) * dt
        ball1.pos += v1 * dt
    if ball2.y >= 0:
        v2 += g * dt
        ball2.pos += v2 * dt
    if ball1.y < 0 and ball2.y < 0:
        print(f"range: {ball1.x:.1f} m and {ball2.x:.1f} m")
        break
` },
{ konu: 'Mechanics', ad: 'Mass on a spring', not: 'Damped oscillation', gor: [{ e: ['x'] }], kod: `m = 2 ~ 0.5..10
k = 40 ~ 1..100
b = 0.5 ~ 0..5
dt = 0.01

x = 1.5
v = 0
ground = line(-3, -0.5, 3, -0.5)
coil = spring(-3, 0, x - 0.5, 0)
block = box(x, 0, 1, 1)

loop:
    F = -k*x - b*v
    v += F/m * dt
    x += v * dt
    block.x = x
    coil.x2 = x - 0.5
` },
{ konu: 'Mechanics', ad: 'Pendulum', not: 'Exact and small-angle motion', gor: [{ e: ['q1', 'q2'] }], kod: `L = 2 ~ 0.5..5
start = 60 ~ 5..170
g = 9.8
dt = 0.01

q1 = q2 = radians(start)
w1 = w2 = 0
rod1 = line(0, 0, 0, -L)
rod2 = line(0, 0, 0, -L)
bob1 = circle(0, -L, r=0.2, color=color.blue)
bob2 = circle(0, -L, r=0.2, color=color.orange)

loop:
    w1 += -g/L * sin(q1) * dt
    q1 += w1 * dt
    w2 += -g/L * q2 * dt
    q2 += w2 * dt
    bob1.pos = (L*sin(q1), -L*cos(q1))
    bob2.pos = (L*sin(q2), -L*cos(q2))
    rod1.axis = bob1.pos
    rod2.axis = bob2.pos
` },
{ konu: 'Mechanics', ad: 'Collision', not: 'Elastic to inelastic', gor: [{ e: ['u1', 'u2'] }], kod: `e = 1 ~ 0..1
m1 = 1 ~ 0.5..5
m2 = 3 ~ 0.5..5

A = box(-4, 0, 1, 1, color=color.blue)
B = box(1, 0, 1.4, 1.4, color=color.orange)
u1 = 3
u2 = -0.5

loop:
    if collide(A, B) and u1 > u2:
        p = m1*u1 + m2*u2
        d = u1 - u2
        u1 = (p - m2*e*d) / (m1 + m2)
        u2 = (p + m1*e*d) / (m1 + m2)
    A.x += u1 * dt
    B.x += u2 * dt
    if t > 4:
        break
` },
{ konu: 'Mechanics', ad: 'Orbit', not: '3D scene, drag to rotate', kod: `GM = 1 ~ 0.5..2
v0 = 1.18 ~ 0.5..1.35
dt = 0.02

sun = sphere(0, 0, 0, r=0.15, color=color.yellow)
planet = sphere(1, 0, 0, r=0.06, color=color.blue, trail=True)
v = vec(0, 0, v0)

loop:
    r = planet.pos - sun.pos
    v += -GM * r / mag(r)**3 * dt
    planet.pos += v * dt
` },
{ konu: 'Numerical methods', ad: 'Euler methods', not: 'Semi-implicit and explicit', gor: [{ e: ['x1', 'x2'] }], kod: `w = 5 ~ 1..50
dt = 0.02 ~ 0.001..0.1
x1 = x2 = 1
v1 = v2 = 0

loop:
    v1 += -w**2 * x1 * dt
    x1 += v1 * dt

    a = -w**2 * x2
    x2 += v2 * dt
    v2 += a * dt

    if t > 4:
        break
` },
];
