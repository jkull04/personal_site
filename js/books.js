(() => {
  'use strict';
  const list=document.getElementById('collection-list'),dialog=document.getElementById('book-detail');
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let books=[],origin;
  function stars(book) {
    const rating=Number(book.rating);
    if(!Number.isInteger(rating*2)||rating<.5||rating>5)return '';
    return `<span class="book-rating" role="img" aria-label="${rating} out of 5 stars">${Array.from({length:5},(_,i)=>'<span aria-hidden="true" class="star '+(rating>=i+1?'on':rating>i?'half':'off')+'"></span>').join('')}</span>`;
  }
  function cover(book) {
    const url=BookData.imageURL(book,'L'),fallback=BookData.imageURL({...book,coverSrc:'',coverId:0},'L');
    return `${url?`<img class="pending-cover" src="${esc(url)}" alt="Cover of ${esc(book.title)}" data-cover-fallback="${esc(fallback)}" width="240" height="360" loading="${book.recommended ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer">`:''}<span class="book-cover-fallback" aria-hidden="true"><span>${esc(book.title)}</span><small>${esc(book.author)}</small></span>`;
  }
  function wireCovers(holder) {
    // Keep the title and author on the shelf while Open Library is loading.
    for (const img of holder.querySelectorAll('img')) {
      const reveal = () => {
        img.classList.remove('pending-cover');
        img.nextElementSibling.hidden = true;
      };
      const retry = () => {
        const fallback = img.dataset.coverFallback;
        if (fallback && img.src !== fallback) {
          delete img.dataset.coverFallback;
          img.src = fallback;
        } else {
          img.hidden = true;
        }
      };
      img.addEventListener('load', reveal, {once: true});
      img.addEventListener('error', retry);
      if (img.complete && img.naturalWidth) reveal();
    }
  }
  function related(book) {
    if (book.id !== '7d31d30f-0c78-4d0c-a450-27dd6bdc65f3') return '';
    return `<nav class="book-related" aria-label="Related work">
      <a href="/projects/shield-of-aeneas/">The Shield of Aeneas</a>
      <a href="/writings/posts/augustus-caesar/">Augustus Caesar’s Dual Depiction in <em>Aeneid</em> VIII</a>
    </nav>`;
  }
  const bookHash = book => '#book-'+encodeURIComponent(book.id);
  function openBook(book,button,keyboard) {
    origin=button;
    const date=/^\d{4}-\d{2}-\d{2}$/.test(book.finished||'')?new Date(book.finished+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):(BookData.finishYear(book)==='Undated'?'':BookData.finishYear(book));
    dialog.querySelector('[data-book-content]').innerHTML=`<div class="book-detail-cover">${cover(book)}</div><div class="book-detail-copy"><h2 id="book-detail-title">${esc(book.title)}</h2><p class="book-author">${esc(book.author)}</p><div class="book-detail-meta">${stars(book)}${date?`<span>Finished ${esc(date)}</span>`:''}</div>${book.recommended===true?`<p class="favorite-label">A favorite of ${esc(BookData.finishYear(book))}</p>`:''}${book.note?.trim()?'<div class="book-note"><h3>My reading notes</h3><p>'+esc(book.note)+'</p></div>':''}${related(book)}</div>`;
    wireCovers(dialog);if(!dialog.open)dialog.showModal();document.body.classList.add('book-modal-open');
    dialog.dataset.input=keyboard?'keyboard':'pointer';
    (keyboard?dialog.querySelector('[data-close-book]'):dialog).focus({preventScroll:true});
  }
  // A direct link can be closed without navigating away from the site.
  // For a shelf click, Back closes the book and Forward opens it again.
  function dismissBook() {
    if (history.state?.fromShelf) {
      history.back();
    } else {
      history.replaceState(history.state, '', location.pathname + location.search);
      dialog.close();
    }
  }
  dialog.querySelector('[data-close-book]').addEventListener('click',dismissBook);
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismissBook()});
  dialog.addEventListener('close',()=>{
    document.body.classList.remove('book-modal-open');
    origin?.focus({preventScroll:true});
  });
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismissBook();
  });
  list.addEventListener('click',event=>{
    const button=event.target.closest('[data-book]');
    if(!button)return;
    const book=books.find(b=>b.id===button.dataset.book);
    if(!book)return;
    history.pushState({fromShelf:true},'',bookHash(book));
    openBook(book,button,event.detail===0);
  });
  const search=document.getElementById('collection-search');
  const count=document.getElementById('collection-count');
  function filterBooks(){
    const q=search.value.trim().toLowerCase();
    const index=new Map(books.map(b=>[b.id,[b.title,b.author]]));
    let total=0;
    for(const button of list.querySelectorAll('[data-book]')){
      button.hidden=!CatalogSearch.matches(q,index.get(button.dataset.book));
      if(!button.hidden)total++;
    }
    for(const year of list.querySelectorAll('.book-year'))year.hidden=!year.querySelector('[data-book]:not([hidden])');
    count.textContent=total?total+' '+(total===1?'book':'books'):'No books found';
  }
  search.addEventListener('input',filterBooks);
  function openLinkedBook() {
    const book=books.find(b=>location.hash===bookHash(b));
    if(!book) {
      if(dialog.open)dialog.close();
      return;
    }
    if(dialog.open && origin?.dataset.book===book.id)return;
    const button=[...list.querySelectorAll('[data-book]')].find(node=>node.dataset.book===book.id);
    if(button.hidden){search.value='';filterBooks();}
    openBook(book,button,true);
  }
  window.addEventListener('hashchange',openLinkedBook);

  function shelf(year,entries,favorites,hasFavorites) {
    if(!entries.length)return '';
    const id=(favorites?'favorites-':'year-')+year;
    const heading=favorites?'My favorites of '+year:hasFavorites?'More from '+year:year;
    const cards=entries.map(book=>`<button type="button" class="book-cover" data-book="${esc(book.id)}" aria-haspopup="dialog" aria-label="Read about ${esc(book.title)} by ${esc(book.author)}">
      ${cover(book)}<span class="book-caption">${esc(book.title)}${stars(book)}</span>
    </button>`).join('');
    return `<section class="book-year${favorites?' favorites':''}" aria-labelledby="${id}">
      <h2 id="${id}">${esc(heading)}</h2><div class="book-cover-grid">${cards}</div>
    </section>`;
  }
  function yearShelves([year,entries]) {
    const picks=entries.filter(book=>book.recommended===true).reverse();
    const others=entries.filter(book=>book.recommended!==true);
    return shelf(year,picks,true)+shelf(year,others,false,picks.length>0);
  }
  fetch('/data/books.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    if(!Array.isArray(data))throw Error();
    const groups=BookData.finishedByYear(data);books=groups.flatMap(([,entries])=>entries);
    list.innerHTML=groups.length?groups.map(yearShelves).join(''):'<p class="books-empty">Finished books will appear here.</p>';
    wireCovers(list);filterBooks();openLinkedBook();
  }).catch(()=>{list.innerHTML='<p>Could not load the bookshelf. Please refresh to try again.</p>';});
})();
